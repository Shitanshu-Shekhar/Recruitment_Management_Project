import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarDays, Clock3, Video, XCircle } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

const InterviewPanel = ({ role }) => {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();
  const toastRef = useRef(toast);
  useEffect(() => { toastRef.current = toast; }, [toast]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/interviews/mine');
      setInterviews(data.interviews || []);
    } catch (error) {
      toastRef.current.error(error.response?.data?.message || 'Could not load interviews');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancelInterview = async (id) => {
    try {
      await api.patch(`/interviews/${id}/status`, { status: 'Cancelled' });
      toastRef.current.success('Interview cancelled');
      load();
    } catch (error) {
      toastRef.current.error(error.response?.data?.message || 'Could not cancel interview');
    }
  };

  const upcoming = interviews.filter((interview) => interview.status === 'Scheduled');
  return (
    <section className="mb-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600"><Video className="h-5 w-5" /></div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">Video interviews</h2>
          <p className="text-xs text-slate-500">{role === 'applicant' ? 'Your recruiter invitations and meeting links.' : 'Your scheduled candidate calls.'}</p>
        </div>
      </div>
      {loading ? <p className="py-3 text-sm text-slate-500">Loading interviews…</p> : upcoming.length === 0 ? (
        <p className="rounded-xl bg-slate-50 px-4 py-5 text-sm text-slate-500">No upcoming interviews yet.</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {upcoming.map((interview) => {
            const otherParty = role === 'applicant' ? interview.recruiter : interview.applicant;
            return (
              <article key={interview._id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{interview.job?.title || 'Interview'}</h3>
                    <p className="mt-0.5 text-sm text-slate-600">{role === 'applicant' ? 'Recruiter' : 'Candidate'}: {otherParty?.name || 'HireWave member'}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">{interview.status}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-indigo-500" />{new Date(interview.scheduledAt).toLocaleString()}</span>
                  <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-indigo-500" />{interview.durationMinutes} minutes</span>
                </div>
                {interview.notes && <p className="mt-3 whitespace-pre-line text-sm text-slate-600">{interview.notes}</p>}
                <div className="mt-4 flex items-center gap-2">
                  <a href={`https://meet.jit.si/${encodeURIComponent(interview.roomName)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                    <Video className="h-4 w-4" /> Join video interview
                  </a>
                  {role === 'recruiter' && <button type="button" onClick={() => cancelInterview(interview._id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-600"><XCircle className="h-4 w-4" /> Cancel</button>}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default InterviewPanel;
