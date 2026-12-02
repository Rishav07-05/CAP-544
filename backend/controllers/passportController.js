import mongoose from 'mongoose';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Registration from '../models/Registration.js';
import EventCheckIn from '../models/EventCheckIn.js';
import Achievement from '../models/Achievement.js';
import StudentProject from '../models/StudentProject.js';
import { ACHIEVEMENT_DEFINITIONS } from '../services/achievementService.js';

function parseProjectSkills(value) {
  if (!value) return [];
  const raw = Array.isArray(value) ? value : String(value).split(',');
  const cleaned = raw
    .map((item) => String(item).trim())
    .filter(Boolean)
    .map((item) => item.slice(0, 30));
  return [...new Set(cleaned)].slice(0, 10);
}

/**
 * @desc    Get authenticated student's Skill Passport, verified attendance, achievements & projects
 * @route   GET /api/passport/me
 * @access  Private
 */
export async function getMyPassport(req, res, next) {
  try {
    const userId = req.user._id;

    const [user, checkIns, totalRegistered, totalOrganized, earnedDocs, projects] = await Promise.all([
      User.findById(userId),
      EventCheckIn.find({ user: userId })
        .populate('post', 'title category date time location lookingForTeammates')
        .sort({ checkedInAt: -1 })
        .lean(),
      Registration.countDocuments({ user: userId, status: 'registered' }),
      Post.countDocuments({ createdBy: userId }),
      Achievement.find({ user: userId }).sort({ earnedAt: -1 }).lean(),
      StudentProject.find({ user: userId }).sort({ createdAt: -1 }).lean(),
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const validCheckIns = checkIns.filter((item) => item.post);
    const categoryBreakdown = {};
    for (const item of validCheckIns) {
      const cat = item.post.category || 'Other';
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
    }

    const earnedMap = new Map(earnedDocs.map((doc) => [doc.key, doc]));
    const achievements = ACHIEVEMENT_DEFINITIONS.map((def) => {
      const earned = earnedMap.get(def.key);
      return {
        key: def.key,
        name: def.name,
        description: def.description,
        icon: def.icon,
        earned: Boolean(earned),
        earnedAt: earned ? earned.earnedAt : null,
      };
    });

    const verifiedEvents = validCheckIns.map((item) => ({
      _id: item._id,
      checkedInAt: item.checkedInAt,
      post: {
        _id: item.post._id,
        title: item.post.title,
        category: item.post.category,
        date: item.post.date,
        time: item.post.time,
        location: item.post.location,
        lookingForTeammates: Boolean(item.post.lookingForTeammates),
      },
    }));

    res.json({
      user: user.toSafeObject(),
      stats: {
        totalRegistered,
        totalAttended: validCheckIns.length,
        totalOrganized,
        totalProjects: projects.length,
        earnedAchievements: earnedDocs.length,
        totalAchievements: ACHIEVEMENT_DEFINITIONS.length,
      },
      categoryBreakdown,
      verifiedEvents,
      achievements,
      projects,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Add a project to the student's Skill Passport (max 8)
 * @route   POST /api/passport/projects
 * @access  Private
 */
export async function createProject(req, res, next) {
  try {
    const existingCount = await StudentProject.countDocuments({ user: req.user._id });
    if (existingCount >= 8) {
      return res.status(400).json({
        message: 'You can showcase up to 8 projects on your Skill Passport',
      });
    }

    const { title, description, skills, projectUrl, githubUrl } = req.body;
    if (!title || !title.trim() || !description || !description.trim()) {
      return res.status(400).json({ message: 'Project title and description are required' });
    }

    const project = await StudentProject.create({
      user: req.user._id,
      title: title.trim(),
      description: description.trim(),
      skills: parseProjectSkills(skills),
      projectUrl: projectUrl ? String(projectUrl).trim() : '',
      githubUrl: githubUrl ? String(githubUrl).trim() : '',
    });

    res.status(201).json({
      message: 'Project added to Skill Passport',
      project,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstErr = Object.values(error.errors)[0]?.message || 'Invalid project data';
      return res.status(400).json({ message: firstErr });
    }
    next(error);
  }
}

/**
 * @desc    Update a project on the student's Skill Passport
 * @route   PUT /api/passport/projects/:projectId
 * @access  Private
 */
export async function updateProject(req, res, next) {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await StudentProject.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own projects' });
    }

    const { title, description, skills, projectUrl, githubUrl } = req.body;
    if (title !== undefined) project.title = String(title).trim();
    if (description !== undefined) project.description = String(description).trim();
    if (skills !== undefined) project.skills = parseProjectSkills(skills);
    if (projectUrl !== undefined) project.projectUrl = String(projectUrl).trim();
    if (githubUrl !== undefined) project.githubUrl = String(githubUrl).trim();

    await project.save();

    res.json({
      message: 'Project updated',
      project,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const firstErr = Object.values(error.errors)[0]?.message || 'Invalid project data';
      return res.status(400).json({ message: firstErr });
    }
    next(error);
  }
}

/**
 * @desc    Delete a project from the student's Skill Passport
 * @route   DELETE /api/passport/projects/:projectId
 * @access  Private
 */
export async function deleteProject(req, res, next) {
  try {
    const { projectId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ message: 'Invalid project ID' });
    }

    const project = await StudentProject.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own projects' });
    }

    await project.deleteOne();
    res.json({ message: 'Project removed from Skill Passport' });
  } catch (error) {
    next(error);
  }
}
