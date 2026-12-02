import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  Award,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/Button';
import { checkInService, getApiErrorMessage } from '../services/api';
import { useApp } from '../context/AppContext';

export default function CheckInPage() {
  const { token } = useParams();
  const { showToast } = useApp();

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [newAchievements, setNewAchievements] = useState([]);

  useEffect(() => {
    const loadPreview = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await checkInService.getPreview(token);
        setPreview(data);
        if (data.alreadyCheckedIn) {
          setConfirmed(true);
        }
      } catch (err) {
        setError(getApiErrorMessage(err, 'Invalid or expired check-in link.'));
      } finally {
        setLoading(false);
      }
    };
    loadPreview();
  }, [token]);

  const handleConfirmCheckIn = async () => {
    setSubmitting(true);
    setError('');
    try {
      const { data } = await checkInService.submitCheckIn(token);
      setConfirmed(true);
      setNewAchievements(data.newlyEarnedAchievements || []);
      showToast('Attendance verified! Check-in recorded.');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not complete check-in.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Event Check-In">
      <div className="max-w-xl mx-auto">
        <div className="bg-[#111111] rounded-xl border border-[#292929] p-6 sm:p-8">
          {loading ? (
            <div className="py-12 text-center text-sm text-[#CFBFA0/75]">
              Verifying check-in pass...
            </div>
          ) : error && !preview ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-semibold text-[#CFBFA0]">
                Check-In Unavailable
              </h2>
              <p className="text-sm text-[#CFBFA0/75]">{error}</p>
              <Link to="/explore" className="inline-block pt-2">
                <Button variant="secondary">Browse Activities</Button>
              </Link>
            </div>
          ) : preview ? (
            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-lg bg-[#FA3518]/10 text-[#FA3518] border border-[#FA3518]/30 flex items-center justify-center shrink-0">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-[#FA3518]">
                    {preview.activity.category}
                  </span>
                  <h1 className="font-display text-xl font-semibold text-[#CFBFA0] mt-0.5">
                    {preview.activity.title}
                  </h1>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#0A0A0A] border border-[#292929] text-xs">
                <div className="flex items-center gap-2 text-[#CFBFA0/75]">
                  <Calendar className="w-4 h-4 text-[#FA3518]" />
                  <span>{preview.activity.date}</span>
                </div>
                <div className="flex items-center gap-2 text-[#CFBFA0/75]">
                  <Clock className="w-4 h-4 text-[#FA3518]" />
                  <span>{preview.activity.time}</span>
                </div>
                <div className="flex items-center gap-2 text-[#CFBFA0/75]">
                  <MapPin className="w-4 h-4 text-[#FA3518]" />
                  <span className="truncate">{preview.activity.location}</span>
                </div>
              </div>

              {error && (
                <div className="p-3.5 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-xs text-[#CFBFA0] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {confirmed ? (
                <div className="p-5 rounded-xl bg-[#0A0A0A] border border-[#FA3518]/40 space-y-4">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#FA3518] shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-[#CFBFA0]">
                        Attendance Verified!
                      </p>
                      <p className="text-xs text-[#CFBFA0/75]">
                        Your verified participation is recorded on your Skill Passport.
                      </p>
                    </div>
                  </div>

                  {newAchievements.length > 0 && (
                    <div className="p-3.5 rounded-lg bg-[#111111] border border-[#292929] space-y-2">
                      <p className="text-xs font-semibold text-[#FA3518] flex items-center gap-1.5">
                        <Award className="w-4 h-4" />
                        New Achievement Unlocked!
                      </p>
                      {newAchievements.map((ach) => (
                        <div key={ach.key} className="text-xs text-[#CFBFA0]">
                          <span className="font-semibold">{ach.name}</span> — {ach.description}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    <Link to="/skill-passport">
                      <Button size="sm">
                        View Skill Passport
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                    <Link to={`/activity/${preview.activity._id}`}>
                      <Button variant="secondary" size="sm">
                        Activity Details
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : preview.activity.isCancelled ? (
                <div className="p-4 rounded-lg bg-[#FA3518]/10 border border-[#FA3518]/40 text-xs text-[#CFBFA0]">
                  This activity has been cancelled, so check-in is closed.
                </div>
              ) : !preview.isRegistered ? (
                <div className="p-4 rounded-xl bg-[#0A0A0A] border border-[#292929] space-y-3">
                  <p className="text-sm font-medium text-[#CFBFA0]">
                    Registration Required
                  </p>
                  <p className="text-xs text-[#CFBFA0/75]">
                    Only students who registered for this activity can verify attendance via QR check-in.
                  </p>
                  <Link to={`/activity/${preview.activity._id}`} className="inline-block">
                    <Button variant="secondary" size="sm">
                      Go to Activity Page
                    </Button>
                  </Link>
                </div>
              ) : !preview.isEventToday ? (
                <div className="p-4 rounded-xl bg-[#0A0A0A] border border-[#292929] text-xs text-[#CFBFA0/75]">
                  Check-in opens on the event date ({preview.activity.date} IST). Today is {preview.todayIST} IST.
                </div>
              ) : (
                <div className="space-y-3">
                  <Button
                    size="lg"
                    onClick={handleConfirmCheckIn}
                    disabled={submitting}
                    className="w-full"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {submitting ? 'Verifying Check-In...' : 'Confirm Verified Check-In'}
                  </Button>
                  <p className="text-[11px] text-center text-[#CFBFA0/50]">
                    This records your verified attendance and updates your Skill Passport achievements.
                  </p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </DashboardLayout>
  );
}
