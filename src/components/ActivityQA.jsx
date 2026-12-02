import { useCallback, useEffect, useState } from 'react';
import {
  MessageSquare,
  Send,
  Reply,
  Trash2,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import Button from './Button';
import ConfirmModal from './ConfirmModal';
import { useApp } from '../context/AppContext';
import { questionService, getApiErrorMessage } from '../services/api';

function formatTimestamp(isoString) {
  if (!isoString) return '';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoString));
}

export default function ActivityQA({ postId, isCreator }) {
  const { user, showToast } = useApp();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyBusy, setReplyBusy] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await questionService.getForPost(postId);
      setQuestions(data.questions || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load questions.'));
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleAsk = async (e) => {
    e.preventDefault();
    const trimmed = newQuestion.trim();
    if (!trimmed) return;

    setSubmitting(true);
    try {
      const { data } = await questionService.create(postId, trimmed);
      setQuestions((prev) => [data.question, ...prev]);
      setNewQuestion('');
      showToast('Question posted.');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not post question.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e, questionId) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;

    setReplyBusy(true);
    try {
      const { data } = await questionService.reply(questionId, trimmed);
      setQuestions((prev) =>
        prev.map((q) => (q.id === questionId ? data.question : q))
      );
      setReplyingId(null);
      setReplyText('');
      showToast('Reply saved.');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not post reply.'), 'error');
    } finally {
      setReplyBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleteBusy(true);
    try {
      await questionService.remove(deleteTargetId);
      setQuestions((prev) => prev.filter((q) => q.id !== deleteTargetId));
      setDeleteTargetId(null);
      showToast('Question deleted.');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Could not delete question.'), 'error');
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <section className="bg-[#111111] rounded-xl border border-[#292929] p-6 sm:p-8 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-[#CFBFA0] flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#FA3518]" />
            Activity Q&amp;A ({questions.length})
          </h2>
          <p className="text-xs text-[#CFBFA0/75] mt-0.5">
            Ask the organizer about requirements, timings, or venue details.
          </p>
        </div>
      </div>

      {/* Ask a Question Form */}
      {user && (
        <form onSubmit={handleAsk} className="space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newQuestion}
              maxLength={500}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Ask a question about this activity..."
              aria-label="Ask a question"
              className="flex-1 rounded-lg border border-[#292929] bg-[#0A0A0A] px-4 py-2.5 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518] focus:ring-2 focus:ring-[#FA3518]/20"
            />
            <Button
              type="submit"
              disabled={submitting || !newQuestion.trim()}
              className="shrink-0"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Posting...' : 'Ask Question'}
            </Button>
          </div>
        </form>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-[#FA3518]/10 border border-[#FA3518]/40 text-[#CFBFA0] text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#FA3518] shrink-0" />
            <span>{error}</span>
          </div>
          <Button size="sm" variant="secondary" onClick={loadQuestions}>
            <RotateCcw className="w-3.5 h-3.5" />
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-20 rounded-xl bg-[#181818] border border-[#292929]" />
          <div className="h-20 rounded-xl bg-[#181818] border border-[#292929]" />
        </div>
      ) : questions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#292929] bg-[#0A0A0A] p-6 text-center">
          <p className="text-sm font-medium text-[#CFBFA0]">No questions yet</p>
          <p className="text-xs text-[#CFBFA0/75] mt-1">
            Be the first to ask the organizer a question.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const canDelete =
              Boolean(user) && (q.author?.id === user.id || isCreator);
            const isReplying = replyingId === q.id;

            return (
              <div
                key={q.id}
                className="rounded-xl border border-[#292929] bg-[#0A0A0A] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {q.author?.avatar ? (
                      <img
                        src={q.author.avatar}
                        alt={q.author.name}
                        className="w-8 h-8 rounded-full object-cover border border-[#292929] shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#181818] border border-[#292929] flex items-center justify-center text-xs font-semibold text-[#CFBFA0] shrink-0">
                        {(q.author?.name || 'S').charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#CFBFA0] truncate">
                        {q.author?.name}
                      </p>
                      <p className="text-[11px] text-[#CFBFA0/50]">
                        {formatTimestamp(q.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isCreator && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingId(isReplying ? null : q.id);
                          setReplyText(q.reply || '');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#CFBFA0/75] hover:text-[#FA3518] hover:bg-[#181818] border border-transparent hover:border-[#292929] transition-colors cursor-pointer"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        {q.reply ? 'Edit Reply' : 'Reply'}
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(q.id)}
                        aria-label="Delete question"
                        className="p-1.5 rounded-lg text-[#CFBFA0/75] hover:text-[#FA3518] hover:bg-[#FA3518]/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-[#CFBFA0] leading-relaxed pl-10">
                  {q.question}
                </p>

                {/* Creator Reply */}
                {q.reply && !isReplying && (
                  <div className="ml-6 sm:ml-10 rounded-xl bg-[#111111] border border-[#292929] p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FA3518]">
                        Organizer Reply
                      </span>
                      {q.repliedAt && (
                        <span className="text-[11px] text-[#CFBFA0/50]">
                          {formatTimestamp(q.repliedAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#CFBFA0/75] leading-relaxed">
                      {q.reply}
                    </p>
                  </div>
                )}

                {/* Inline Reply Form (Creator Only) */}
                {isCreator && isReplying && (
                  <form
                    onSubmit={(e) => handleReplySubmit(e, q.id)}
                    className="ml-6 sm:ml-10 flex flex-col sm:flex-row gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={replyText}
                      maxLength={1000}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write your reply as organizer..."
                      className="flex-1 rounded-lg border border-[#292929] bg-[#111111] px-3.5 py-2 text-sm text-[#CFBFA0] placeholder:text-[#CFBFA0/50] focus:outline-none focus:border-[#FA3518]"
                      required
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setReplyingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        variant="sage"
                        size="sm"
                        disabled={replyBusy || !replyText.trim()}
                      >
                        {replyBusy ? 'Saving...' : 'Save Reply'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Question"
        message="Are you sure you want to delete this question? This action cannot be undone."
        confirmLabel="Delete"
        loading={deleteBusy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </section>
  );
}
