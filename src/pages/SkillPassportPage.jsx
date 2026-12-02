import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Lock,
  FolderGit2,
  Plus,
  ExternalLink,
  Trash2,
  Edit3,
  X,
  Calendar,
  Footprints,
  Flame,
  Compass,
  Users,
  Code2,
  HeartHandshake,
  Lightbulb,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import { passportService, getApiErrorMessage } from '../services/api';
import { useApp } from '../context/AppContext';

const ACHIEVEMENT_ICONS = {
  Footprints,
  Flame,
  Compass,
  Users,
  Code2,
  HeartHandshake,
  Lightbulb,
};

export default function SkillPassportPage() {
  const { user, showToast } = useApp();

  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [savingProject, setSavingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    skillsText: '',
    projectUrl: '',
    githubUrl: '',
  });

  const loadPassport = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await passportService.getMyPassport();
      setPassport(data);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load Skill Passport.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user) loadPassport();
  }, [user, loadPassport]);

  const openNewProjectModal = () => {
    setEditingProject(null);
    setProjectForm({
      title: '',
      description: '',
      skillsText: '',
      projectUrl: '',
      githubUrl: '',
    });
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (project) => {
    setEditingProject(project);
    setProjectForm({
      title: project.title || '',
      description: project.description || '',
      skillsText: (project.skills || []).join(', '),
      projectUrl: project.projectUrl || '',
      githubUrl: project.githubUrl || '',
    });
    setProjectModalOpen(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSavingProject(true);
    try {
      const payload = {
        title: projectForm.title.trim(),
        description: projectForm.description.trim(),
        skills: projectForm.skillsText,
        projectUrl: projectForm.projectUrl.trim(),
        githubUrl: projectForm.githubUrl.trim(),
      };
      if (editingProject) {
        await passportService.updateProject(editingProject._id, payload);
        showToast('Project updated!');
      } else {
        await passportService.createProject(payload);
        showToast('Project added to Skill Passport!');
      }
      setProjectModalOpen(false);
      await loadPassport();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not save project.'), 'error');
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      await passportService.deleteProject(projectId);
      showToast('Project removed.');
      await loadPassport();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not delete project.'), 'error');
    }
  };

  return (
    <DashboardLayout title="Skill Passport">
      <div className="space-y-6">
        {loading && !passport ? (
          <div className="bg-[#111111] rounded-xl border border-[#292929] p-12 text-center text-sm text-[#CFBFA0/75]">
            Loading your Skill Passport...
          </div>
        ) : !passport ? (
          <EmptyState
            title="Skill Passport unavailable"
            description="Could not load your passport data."
            actionLabel="Retry"
            onAction={loadPassport}
          />
        ) : (
          <>
            {/* Header & KPI Row */}
            <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 mb-2">
                    <Award className="w-3.5 h-3.5" />
                    Verified Campus Record
                  </span>
                  <h1 className="font-display text-2xl font-semibold text-[#CFBFA0]">
                    {passport.user?.name}&apos;s Skill Passport
                  </h1>
                  <p className="text-sm text-[#CFBFA0/75] mt-0.5">
                    {passport.user?.course} • Achievements unlock only through QR-verified event attendance.
                  </p>
                </div>
                <Link to="/profile">
                  <Button variant="secondary" size="sm">
                    Edit Skills in Profile
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75]">Verified Attendance</p>
                  <p className="font-display text-2xl font-semibold text-[#FA3518] mt-1">
                    {passport.stats.totalAttended}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75]">Achievements Earned</p>
                  <p className="font-display text-2xl font-semibold text-[#CFBFA0] mt-1">
                    {passport.stats.earnedAchievements} / {passport.stats.totalAchievements}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75]">Showcase Projects</p>
                  <p className="font-display text-2xl font-semibold text-[#CFBFA0] mt-1">
                    {passport.stats.totalProjects} / 8
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#0A0A0A] border border-[#292929]">
                  <p className="text-xs text-[#CFBFA0/75]">Events Organized</p>
                  <p className="font-display text-2xl font-semibold text-[#CFBFA0] mt-1">
                    {passport.stats.totalOrganized}
                  </p>
                </div>
              </div>
            </div>

            {/* Achievement Wall */}
            <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 space-y-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#CFBFA0]">
                  Achievement Wall
                </h2>
                <p className="text-xs text-[#CFBFA0/75]">
                  Check in via organizer QR codes at campus events to unlock verified badges.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {(passport.achievements || []).map((ach) => {
                  const Icon = ACHIEVEMENT_ICONS[ach.icon] || Award;
                  return (
                    <div
                      key={ach.key}
                      className={`p-4 rounded-xl border transition-colors ${
                        ach.earned
                          ? 'bg-[#181818] border-[#FA3518]/50'
                          : 'bg-[#0A0A0A] border-[#292929] opacity-65'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-2.5">
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                            ach.earned
                              ? 'bg-[#FA3518] text-black'
                              : 'bg-[#111111] border border-[#292929] text-[#CFBFA0/50]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        {ach.earned ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FA3518]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Earned
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#CFBFA0/50]">
                            <Lock className="w-3 h-3" />
                            Locked
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-[#CFBFA0]">
                        {ach.name}
                      </h3>
                      <p className="text-xs text-[#CFBFA0/75] mt-1 leading-relaxed">
                        {ach.description}
                      </p>
                      {ach.earned && ach.earnedAt && (
                        <p className="text-[11px] text-[#FA3518] mt-2">
                          Unlocked {new Date(ach.earnedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Student Projects Showcase */}
            <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#CFBFA0] flex items-center gap-2">
                    <FolderGit2 className="w-5 h-5 text-[#FA3518]" />
                    Projects Showcase
                  </h2>
                  <p className="text-xs text-[#CFBFA0/75]">
                    Highlight up to 8 campus or personal projects on your passport.
                  </p>
                </div>
                {(passport.projects || []).length < 8 && (
                  <Button size="sm" onClick={openNewProjectModal}>
                    <Plus className="w-4 h-4" />
                    Add Project
                  </Button>
                )}
              </div>

              {(passport.projects || []).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {passport.projects.map((proj) => (
                    <div
                      key={proj._id}
                      className="p-5 rounded-xl bg-[#0A0A0A] border border-[#292929] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-base font-semibold text-[#CFBFA0]">
                            {proj.title}
                          </h3>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => openEditProjectModal(proj)}
                              className="p-1.5 rounded-lg text-[#CFBFA0/75] hover:text-[#CFBFA0] hover:bg-[#181818] cursor-pointer"
                              title="Edit project"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProject(proj._id)}
                              className="p-1.5 rounded-lg text-[#CFBFA0/75] hover:text-[#FA3518] hover:bg-[#FA3518]/10 cursor-pointer"
                              title="Delete project"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-[#CFBFA0/75] leading-relaxed">
                          {proj.description}
                        </p>
                        {(proj.skills || []).length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {proj.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#181818] border border-[#292929] text-[#CFBFA0]"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {(proj.projectUrl || proj.githubUrl) && (
                        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#292929] text-xs font-medium">
                          {proj.projectUrl && (
                            <a
                              href={proj.projectUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#FA3518] hover:underline"
                            >
                              Live Demo
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {proj.githubUrl && (
                            <a
                              href={proj.githubUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[#CFBFA0] hover:text-[#FA3518]"
                            >
                              GitHub Repo
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-[#0A0A0A] border border-[#292929] text-center space-y-2">
                  <p className="text-sm text-[#CFBFA0/75]">
                    No projects showcased yet.
                  </p>
                  <Button variant="secondary" size="sm" onClick={openNewProjectModal}>
                    <Plus className="w-4 h-4" />
                    Add Your First Project
                  </Button>
                </div>
              )}
            </div>

            {/* Verified Attendance History */}
            <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-[#CFBFA0]">
                  Verified Participation History
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(passport.categoryBreakdown || {}).map(([cat, count]) => (
                    <span
                      key={cat}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#181818] border border-[#292929] text-[#CFBFA0]"
                    >
                      {cat}: {count}
                    </span>
                  ))}
                </div>
              </div>

              {(passport.verifiedEvents || []).length > 0 ? (
                <div className="divide-y divide-[#292929]">
                  {passport.verifiedEvents.map((ev) => (
                    <div
                      key={ev._id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <Link
                          to={`/activity/${ev.post._id}`}
                          className="text-sm font-semibold text-[#CFBFA0] hover:text-[#FA3518]"
                        >
                          {ev.post.title}
                        </Link>
                        <p className="text-xs text-[#CFBFA0/75] flex items-center gap-2 mt-0.5">
                          <span>{ev.post.category}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {ev.post.date}
                          </span>
                          <span>•</span>
                          <span>{ev.post.location}</span>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FA3518] shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Checked in {new Date(ev.checkedInAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#CFBFA0/75]">
                  Attend a campus event and scan the organizer&apos;s QR code to record your first verified check-in.
                </p>
              )}
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Project Modal */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#111111] rounded-xl border border-[#292929] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#CFBFA0]">
                {editingProject ? 'Edit Project' : 'Add Showcase Project'}
              </h3>
              <button
                onClick={() => setProjectModalOpen(false)}
                className="text-[#CFBFA0/75] hover:text-[#CFBFA0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProject} className="space-y-4">
              <Input
                label="Project Title"
                required
                placeholder="e.g. Campus Shuttle Tracker"
                value={projectForm.title}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, title: e.target.value })
                }
              />
              <div>
                <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={500}
                  placeholder="What did you build and what impact did it have?"
                  value={projectForm.description}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, description: e.target.value })
                  }
                  className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518]"
                />
              </div>
              <Input
                label="Skills Used (comma separated)"
                placeholder="e.g. React, Node.js, MongoDB"
                value={projectForm.skillsText}
                onChange={(e) =>
                  setProjectForm({ ...projectForm, skillsText: e.target.value })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Live URL (Optional)"
                  type="url"
                  placeholder="https://..."
                  value={projectForm.projectUrl}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, projectUrl: e.target.value })
                  }
                />
                <Input
                  label="GitHub URL (Optional)"
                  type="url"
                  placeholder="https://github.com/..."
                  value={projectForm.githubUrl}
                  onChange={(e) =>
                    setProjectForm({ ...projectForm, githubUrl: e.target.value })
                  }
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setProjectModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="sage" size="sm" disabled={savingProject}>
                  {savingProject ? 'Saving...' : editingProject ? 'Save Changes' : 'Add Project'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
