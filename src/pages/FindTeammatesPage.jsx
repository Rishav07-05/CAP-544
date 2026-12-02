import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Sparkles,
  Send,
  Check,
  X,
  Clock,
  Inbox,
  ArrowUpRight,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import Input from '../components/Input';
import EmptyState from '../components/EmptyState';
import {
  teammateService,
  matchingService,
  getApiErrorMessage,
} from '../services/api';
import { useApp } from '../context/AppContext';

export default function FindTeammatesPage() {
  const { user, showToast } = useApp();

  const [activeTab, setActiveTab] = useState('discover');
  const [students, setStudents] = useState([]);
  const [matches, setMatches] = useState([]);
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    skill: '',
    interest: '',
    role: '',
  });

  const [requestTarget, setRequestTarget] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);
  const [respondingId, setRespondingId] = useState(null);

  const loadRequests = useCallback(async () => {
    try {
      const { data } = await teammateService.getRequests();
      setIncoming(data.incoming || []);
      setOutgoing(data.outgoing || []);
    } catch {
      // Ignore silent background refresh errors
    }
  }, []);

  const loadDiscover = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search.trim()) params.search = filters.search.trim();
      if (filters.skill.trim()) params.skill = filters.skill.trim();
      if (filters.interest.trim()) params.interest = filters.interest.trim();
      if (filters.role.trim()) params.role = filters.role.trim();

      const [discoverRes, matchRes] = await Promise.all([
        teammateService.discover(params),
        matchingService.getRecommendedTeammates(12),
      ]);
      setStudents(discoverRes.data.students || []);
      setMatches(matchRes.data.recommendations || []);
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Failed to load teammates.'), 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    if (!user) return;
    loadDiscover();
    loadRequests();
  }, [user, loadDiscover, loadRequests]);

  const handleSendRequest = async (e) => {
    e.preventDefault();
    if (!requestTarget) return;
    setSendingRequest(true);
    try {
      await teammateService.sendRequest({
        recipientId: requestTarget.id,
        message: requestMessage.trim(),
      });
      showToast(`Teammate request sent to ${requestTarget.name}!`);
      setRequestTarget(null);
      setRequestMessage('');
      await loadRequests();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not send request.'), 'error');
    } finally {
      setSendingRequest(false);
    }
  };

  const handleRespond = async (requestId, status) => {
    setRespondingId(requestId);
    try {
      await teammateService.respondToRequest(requestId, status);
      showToast(
        status === 'accepted'
          ? 'Teammate request accepted!'
          : 'Teammate request declined.'
      );
      await loadRequests();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Action failed.'), 'error');
    } finally {
      setRespondingId(null);
    }
  };

  const handleCancelRequest = async (requestId) => {
    setRespondingId(requestId);
    try {
      await teammateService.cancelRequest(requestId);
      showToast('Request cancelled.');
      await loadRequests();
    } catch (error) {
      showToast(getApiErrorMessage(error, 'Could not cancel request.'), 'error');
    } finally {
      setRespondingId(null);
    }
  };

  const outgoingStatusByUserId = new Map(
    outgoing.map((req) => [req.recipient?.id, req.status])
  );
  const pendingIncomingCount = incoming.filter((r) => r.status === 'pending').length;

  const renderStudentCard = (student, isMatchCard = false) => {
    const existingStatus = outgoingStatusByUserId.get(student.id);
    const allSkills = [
      ...(student.technicalSkills || []),
      ...(student.nonTechnicalSkills || []),
    ].slice(0, 6);

    return (
      <div
        key={student.id}
        className="bg-[#111111] rounded-xl border border-[#292929] hover:border-[#FA3518]/60 transition-colors p-5 flex flex-col justify-between gap-4"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {student.avatar ? (
                <img
                  src={student.avatar}
                  alt={student.name}
                  className="w-11 h-11 rounded-full object-cover border border-[#292929] shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-sm font-semibold text-[#CFBFA0] shrink-0">
                  {(student.name || 'S').charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-[#CFBFA0] truncate">
                  {student.name}
                </h3>
                <p className="text-xs text-[#CFBFA0/75] truncate">
                  {student.course}
                  {student.hostel ? ` • ${student.hostel}` : ''}
                </p>
              </div>
            </div>

            {isMatchCard && typeof student.matchScore === 'number' ? (
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 shrink-0">
                {student.matchScore}% Match
              </span>
            ) : student.lookingForTeammates ? (
              <span className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#181818] text-[#CFBFA0/75] border border-[#292929] shrink-0">
                Open
              </span>
            ) : null}
          </div>

          {student.bio && (
            <p className="text-xs text-[#CFBFA0/75] line-clamp-2 leading-relaxed">
              {student.bio}
            </p>
          )}

          {isMatchCard && (student.matchReasons || []).length > 0 && (
            <div className="p-2.5 rounded-lg bg-[#0A0A0A] border border-[#292929] space-y-1">
              {student.matchReasons.map((reason) => (
                <p key={reason} className="text-[11px] text-[#CFBFA0/75] flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-[#FA3518] shrink-0" />
                  <span>{reason}</span>
                </p>
              ))}
            </div>
          )}

          {allSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {allSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#181818] text-[#CFBFA0] border border-[#292929]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}

          {(student.preferredRoles || []).length > 0 && (
            <p className="text-[11px] text-[#CFBFA0/75]">
              <span className="font-medium text-[#CFBFA0]">Roles:</span>{' '}
              {student.preferredRoles.slice(0, 3).join(', ')}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#292929] flex items-center justify-between gap-2">
          {existingStatus ? (
            <span className="text-xs font-medium text-[#FA3518] capitalize">
              Request {existingStatus}
            </span>
          ) : (
            <Button
              size="sm"
              className="w-full"
              onClick={() => {
                setRequestTarget(student);
                setRequestMessage('');
              }}
            >
              <Send className="w-3.5 h-3.5" />
              Connect as Teammate
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout title="Find Teammates">
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-semibold text-[#CFBFA0]">
              Find Your Teammates
            </h1>
            <p className="text-sm text-[#CFBFA0/75] mt-1">
              Connect with LPU students by technical skills, non-technical strengths, and preferred team roles.
            </p>
          </div>
          <Link to="/profile">
            <Button variant="secondary" size="sm">
              Update My Skills
              <ArrowUpRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'discover', label: 'Discover Students', icon: Users },
            { id: 'matches', label: 'Smart Matches', icon: Sparkles },
            {
              id: 'incoming',
              label: `Incoming (${pendingIncomingCount})`,
              icon: Inbox,
            },
            {
              id: 'outgoing',
              label: `Outgoing (${outgoing.length})`,
              icon: Clock,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FA3518] text-black font-semibold'
                    : 'bg-[#111111] text-[#CFBFA0/75] border border-[#292929] hover:border-[#FA3518]/60 hover:text-[#CFBFA0]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Discover */}
        {activeTab === 'discover' && (
          <div className="space-y-5">
            <div className="bg-[#111111] rounded-xl border border-[#292929] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Input
                placeholder="Search name, bio, course..."
                icon={Search}
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              />
              <Input
                placeholder="Filter by skill (e.g. React)"
                value={filters.skill}
                onChange={(e) => setFilters({ ...filters, skill: e.target.value })}
              />
              <Input
                placeholder="Filter by interest"
                value={filters.interest}
                onChange={(e) => setFilters({ ...filters, interest: e.target.value })}
              />
              <Input
                placeholder="Filter by role (e.g. Designer)"
                value={filters.role}
                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
              />
            </div>

            {loading ? (
              <div className="bg-[#111111] rounded-xl border border-[#292929] p-10 text-center text-sm text-[#CFBFA0/75]">
                Finding teammates...
              </div>
            ) : students.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {students.map((student) => renderStudentCard(student, false))}
              </div>
            ) : (
              <EmptyState
                title="No matching teammates found"
                description="Try clearing a filter or encourage peers to enable 'Open to Teaming Up' in their profile."
                actionLabel="Clear Filters"
                onAction={() =>
                  setFilters({ search: '', skill: '', interest: '', role: '' })
                }
              />
            )}
          </div>
        )}

        {/* Tab 2: Smart Matches */}
        {activeTab === 'matches' && (
          <div>
            {loading ? (
              <div className="bg-[#111111] rounded-xl border border-[#292929] p-10 text-center text-sm text-[#CFBFA0/75]">
                Calculating compatibility scores...
              </div>
            ) : matches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {matches.map((student) => renderStudentCard(student, true))}
              </div>
            ) : (
              <EmptyState
                title="No smart teammate matches yet"
                description="Add technical skills, interests, and preferred roles to your profile to unlock personalized matches."
              />
            )}
          </div>
        )}

        {/* Tab 3: Incoming Requests */}
        {activeTab === 'incoming' && (
          <div className="space-y-3">
            {incoming.length > 0 ? (
              incoming.map((req) => (
                <div
                  key={req.id}
                  className="bg-[#111111] rounded-xl border border-[#292929] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#CFBFA0]">
                        {req.sender?.name}
                      </p>
                      <span className="text-xs text-[#CFBFA0/75]">
                        ({req.sender?.course})
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium capitalize bg-[#181818] border border-[#292929] text-[#CFBFA0/75]">
                        {req.status}
                      </span>
                    </div>
                    {req.message && (
                      <p className="text-sm text-[#CFBFA0/75]">“{req.message}”</p>
                    )}
                    {(req.sender?.technicalSkills || []).length > 0 && (
                      <p className="text-xs text-[#CFBFA0/50]">
                        Skills: {req.sender.technicalSkills.slice(0, 5).join(', ')}
                      </p>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        disabled={respondingId === req.id}
                        onClick={() => handleRespond(req.id, 'accepted')}
                      >
                        <Check className="w-4 h-4" />
                        Accept
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={respondingId === req.id}
                        onClick={() => handleRespond(req.id, 'rejected')}
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </Button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                title="No incoming teammate requests"
                description="When another student invites you to collaborate, their request will appear here."
              />
            )}
          </div>
        )}

        {/* Tab 4: Outgoing Requests */}
        {activeTab === 'outgoing' && (
          <div className="space-y-3">
            {outgoing.length > 0 ? (
              outgoing.map((req) => (
                <div
                  key={req.id}
                  className="bg-[#111111] rounded-xl border border-[#292929] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-[#CFBFA0]">
                        {req.recipient?.name}
                      </p>
                      <span className="text-xs text-[#CFBFA0/75]">
                        ({req.recipient?.course})
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-medium capitalize bg-[#181818] border border-[#292929] text-[#CFBFA0/75]">
                        {req.status}
                      </span>
                    </div>
                    {req.message && (
                      <p className="text-sm text-[#CFBFA0/75]">“{req.message}”</p>
                    )}
                  </div>

                  {req.status === 'pending' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={respondingId === req.id}
                      onClick={() => handleCancelRequest(req.id)}
                    >
                      <X className="w-4 h-4" />
                      Cancel Request
                    </Button>
                  )}
                </div>
              ))
            ) : (
              <EmptyState
                title="No outgoing requests"
                description="Send a teammate request from Discover or Smart Matches to start collaborating."
              />
            )}
          </div>
        )}
      </div>

      {/* Send Request Modal */}
      {requestTarget && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#111111] rounded-xl border border-[#292929] max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#CFBFA0]">
                Connect with {requestTarget.name}
              </h3>
              <button
                onClick={() => setRequestTarget(null)}
                className="text-[#CFBFA0/75] hover:text-[#CFBFA0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSendRequest} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#CFBFA0] mb-1.5">
                  Introductory Note (Optional)
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  placeholder="Hi! I'm building a team for the upcoming hackathon and loved your React skills..."
                  value={requestMessage}
                  onChange={(e) => setRequestMessage(e.target.value)}
                  className="w-full rounded-lg border border-[#292929] bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setRequestTarget(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm" disabled={sendingRequest}>
                  <Send className="w-3.5 h-3.5" />
                  {sendingRequest ? 'Sending...' : 'Send Request'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
