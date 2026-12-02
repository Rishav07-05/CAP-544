import User from '../models/User.js';
import Post from '../models/Post.js';
import Registration from '../models/Registration.js';
import TeammateRequest from '../models/TeammateRequest.js';
import { getTodayIST } from '../utils/dateUtils.js';
import { attachRegistrationsToPosts } from './postController.js';

function normalizeSet(arr) {
  if (!Array.isArray(arr)) return new Set();
  return new Set(arr.map((item) => String(item).trim().toLowerCase()).filter(Boolean));
}

function findOverlap(setA, listB) {
  if (!Array.isArray(listB) || setA.size === 0) return [];
  const matches = [];
  for (const item of listB) {
    const clean = String(item).trim();
    if (clean && setA.has(clean.toLowerCase())) {
      matches.push(clean);
    }
  }
  return [...new Set(matches)];
}

/**
 * @desc    Get smart-matched upcoming activities for the authenticated student
 * @route   GET /api/matching/activities
 * @access  Private
 */
export async function getRecommendedActivities(req, res, next) {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);
    const todayIST = getTodayIST();

    const [currentUser, myRegistrations, candidatePosts] = await Promise.all([
      User.findById(req.user._id).lean(),
      Registration.find({ user: req.user._id, status: 'registered' }).select('post').lean(),
      Post.find({
        createdBy: { $ne: req.user._id },
        status: 'open',
        date: { $gte: todayIST },
        $or: [
          { registrationDeadline: { $exists: false } },
          { registrationDeadline: '' },
          { registrationDeadline: { $gte: todayIST } },
        ],
      })
        .populate('createdBy', 'name profileImage course hostel')
        .sort({ date: 1, createdAt: -1 })
        .limit(80)
        .lean(),
    ]);

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const joinedPostIds = new Set(myRegistrations.map((r) => r.post.toString()));
    const openPosts = candidatePosts.filter((p) => !joinedPostIds.has(p._id.toString()));

    const formattedPosts = await attachRegistrationsToPosts(openPosts, req.user._id);

    const userSkills = normalizeSet([
      ...(currentUser.technicalSkills || []),
      ...(currentUser.nonTechnicalSkills || []),
      ...(currentUser.preferredRoles || []),
    ]);
    const userInterests = normalizeSet([
      ...(currentUser.interests || []),
      ...(currentUser.preferredCollaborationAreas || []),
    ]);
    const userCourse = (currentUser.course || '').trim().toLowerCase();

    const scored = formattedPosts
      .filter((post) => {
        const capacity = Number(post.requiredParticipants) || 0;
        const count = Number(post.registrationCount ?? post.participantsCount) || 0;
        return capacity === 0 || count < capacity;
      })
      .map((post) => {
        let score = 0;
        const reasons = [];

        // 1. Skill & Role Match (up to 50 pts)
        const targetSkills = [
          ...(post.requiredSkills || []),
          ...(post.preferredRoles || []),
        ];
        const skillMatches = findOverlap(userSkills, targetSkills);
        if (targetSkills.length > 0) {
          if (skillMatches.length > 0) {
            const ratio = Math.min(skillMatches.length / Math.min(targetSkills.length, 3), 1);
            score += Math.round(ratio * 50);
            reasons.push(`Matches ${skillMatches.slice(0, 3).join(', ')}`);
          }
        } else if (userSkills.size > 0) {
          const text = `${post.title} ${post.description}`.toLowerCase();
          const textMatches = [...userSkills].filter((s) => text.includes(s));
          if (textMatches.length > 0) {
            score += Math.min(textMatches.length * 15, 30);
            reasons.push(`Relevant to ${textMatches.slice(0, 2).join(', ')}`);
          }
        }

        // 2. Interest & Category Alignment (up to 30 pts)
        const catLower = (post.category || '').toLowerCase();
        const interestMatch =
          userInterests.has(catLower) ||
          [...userInterests].some(
            (i) =>
              catLower.includes(i) ||
              i.includes(catLower) ||
              `${post.title} ${post.description}`.toLowerCase().includes(i)
          );
        if (interestMatch) {
          score += 30;
          reasons.push(`Aligns with your ${post.category} interest`);
        }

        // 3. Course Relevance (up to 10 pts)
        const postCourse = (post.creator?.course || post.createdBy?.course || '').trim().toLowerCase();
        if (userCourse && postCourse && userCourse === postCourse) {
          score += 10;
          reasons.push(`From ${post.creator?.course || post.createdBy?.course}`);
        } else {
          score += 4;
        }

        // 4. Collaboration Fit (up to 10 pts)
        if (post.lookingForTeammates && currentUser.lookingForTeammates) {
          score += 10;
          reasons.push('Actively seeking teammates');
        } else if (post.lookingForTeammates) {
          score += 6;
          reasons.push('Open for team collaboration');
        }

        const matchScore = Math.min(Math.max(Math.round(score), 5), 100);
        if (reasons.length === 0) {
          reasons.push(`Upcoming ${post.category} opportunity`);
        }

        return {
          ...post,
          matchScore,
          matchReasons: reasons.slice(0, 3),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    res.json({
      recommendations: scored,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * @desc    Get smart-matched teammates for the authenticated student
 * @route   GET /api/matching/teammates
 * @access  Private
 */
export async function getRecommendedTeammates(req, res, next) {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 8, 1), 20);

    const [currentUser, existingRequests, candidates] = await Promise.all([
      User.findById(req.user._id).lean(),
      TeammateRequest.find({
        $or: [{ sender: req.user._id }, { recipient: req.user._id }],
        status: { $in: ['pending', 'accepted'] },
      })
        .select('sender recipient')
        .lean(),
      User.find({ _id: { $ne: req.user._id }, lookingForTeammates: true })
        .select(
          'name profileImage course hostel bio interests technicalSkills nonTechnicalSkills preferredCollaborationAreas preferredRoles lookingForTeammates'
        )
        .limit(100)
        .lean(),
    ]);

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const excludedUserIds = new Set();
    for (const reqDoc of existingRequests) {
      excludedUserIds.add(reqDoc.sender.toString());
      excludedUserIds.add(reqDoc.recipient.toString());
    }

    const mySkills = normalizeSet([
      ...(currentUser.technicalSkills || []),
      ...(currentUser.nonTechnicalSkills || []),
    ]);
    const myAreas = normalizeSet([
      ...(currentUser.preferredCollaborationAreas || []),
      ...(currentUser.interests || []),
    ]);
    const myRoles = normalizeSet(currentUser.preferredRoles || []);
    const myCourse = (currentUser.course || '').trim().toLowerCase();

    const scored = candidates
      .filter((c) => !excludedUserIds.has(c._id.toString()))
      .map((candidate) => {
        let score = 0;
        const reasons = [];

        const candSkills = [
          ...(candidate.technicalSkills || []),
          ...(candidate.nonTechnicalSkills || []),
        ];
        const sharedSkills = findOverlap(mySkills, candSkills);
        const candRoles = candidate.preferredRoles || [];
        const complementaryRoles = candRoles.filter(
          (r) => r && !myRoles.has(r.trim().toLowerCase())
        );

        // 1. Skills & Complementary Roles (up to 45 pts)
        let skillScore = 0;
        if (sharedSkills.length > 0) {
          skillScore += Math.min(sharedSkills.length * 12, 30);
          reasons.push(`Shared skills: ${sharedSkills.slice(0, 2).join(', ')}`);
        }
        if (complementaryRoles.length > 0) {
          skillScore += 15;
          reasons.push(`Brings ${complementaryRoles[0]} role`);
        }
        score += Math.min(skillScore, 45);

        // 2. Collaboration Areas & Interests (up to 25 pts)
        const candAreas = [
          ...(candidate.preferredCollaborationAreas || []),
          ...(candidate.interests || []),
        ];
        const sharedAreas = findOverlap(myAreas, candAreas);
        if (sharedAreas.length > 0) {
          score += Math.min(sharedAreas.length * 12, 25);
          reasons.push(`Both interested in ${sharedAreas.slice(0, 2).join(', ')}`);
        }

        // 3. Availability (up to 20 pts)
        if (candidate.lookingForTeammates) {
          score += 20;
          reasons.push('Actively looking for teammates');
        } else {
          score += 5;
        }

        // 4. Course Context (up to 10 pts)
        const candCourse = (candidate.course || '').trim().toLowerCase();
        if (myCourse && candCourse && myCourse === candCourse) {
          score += 10;
        } else {
          score += 4;
        }

        const matchScore = Math.min(Math.max(Math.round(score), 5), 100);
        if (reasons.length === 0) {
          reasons.push(`${candidate.course || 'Campus'} student`);
        }

        return {
          id: candidate._id.toString(),
          _id: candidate._id,
          name: candidate.name,
          avatar: candidate.profileImage || '',
          course: candidate.course || '',
          hostel: candidate.hostel || '',
          bio: candidate.bio || '',
          interests: candidate.interests || [],
          technicalSkills: candidate.technicalSkills || [],
          nonTechnicalSkills: candidate.nonTechnicalSkills || [],
          preferredCollaborationAreas: candidate.preferredCollaborationAreas || [],
          preferredRoles: candidate.preferredRoles || [],
          lookingForTeammates: Boolean(candidate.lookingForTeammates),
          matchScore,
          matchReasons: reasons.slice(0, 3),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);

    res.json({
      recommendations: scored,
    });
  } catch (error) {
    next(error);
  }
}
