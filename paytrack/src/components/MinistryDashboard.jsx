import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Users, ClipboardCheck, UserPlus, Calendar, RefreshCw, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Card, StatCard, Button, Badge, SectionHeader, EmptyState } from './ui';
import FSpinner from './FSpinner';
import { fetchMembers } from '../api/customers';
import { fetchAttendanceSummary } from '../api/attendance';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://flowora-backend-only.onrender.com';

const prettyDate = (value) => {
  if (!value) return '';
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric', month: 'short' });
};

// The pastor's home. Deliberately contains no offering, expense or balance
// figures: the backend does not send them to this role either.
const MinistryDashboard = ({ onTakeAttendance, onOpenMembers, onOpenEvents }) => {
  const { token, user } = useStore();
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const [memberList, attendanceSummary, eventRes] = await Promise.all([
        fetchMembers(token),
        fetchAttendanceSummary(token).catch(() => null),
        fetch(`${BACKEND_URL}/api/events`, { headers: { Authorization: `Bearer ${token}` } })
          .then((r) => r.json())
          .catch(() => ({})),
      ]);
      setMembers(memberList || []);
      setAttendance(attendanceSummary || null);
      setEvents(eventRes?.events || []);
    } catch (err) {
      setError(err.message || 'Could not load the ministry overview.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const monthStart = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  }, []);

  const newThisMonth = members.filter((m) => new Date(m.createdAt).getTime() >= monthStart).length;

  const upcoming = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return events
      .filter((e) => e.date >= today && e.status !== 'cancelled')
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 4);
  }, [events]);

  const trend = (attendance?.trend || []).slice(-6);
  const maxTrend = Math.max(1, ...trend.map((t) => t.count || 0));
  const firstName = (user?.name || '').split(' ')[0];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <FSpinner />
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-display text-ink">
            {firstName ? `Welcome, ${firstName}` : 'Ministry overview'}
          </h1>
          <p className="text-body text-ink-muted mt-0.5">
            Here is how {user?.businessName || 'your church'} is doing.
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={load}>
          <span className="hidden sm:inline">Refresh</span>
        </Button>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-field bg-warning-soft border border-amber-200 text-warning text-body">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Members"
          value={String(members.length)}
          subtitle={newThisMonth > 0 ? `${newThisMonth} new this month` : 'In the directory'}
          icon={Users}
          tone="brand"
        />
        <StatCard
          title="Last service"
          value={attendance?.lastSession ? String(attendance.lastSession.count) : '—'}
          subtitle={attendance?.lastSession ? prettyDate(attendance.lastSession.date) : 'No attendance yet'}
          icon={ClipboardCheck}
          tone="positive"
        />
        <StatCard
          title="Visitors"
          value={String(attendance?.visitorsThisMonth ?? 0)}
          subtitle="This month"
          icon={UserPlus}
          tone="info"
        />
        <StatCard
          title="Upcoming"
          value={String(upcoming.length)}
          subtitle="Services & events"
          icon={Calendar}
          tone="neutral"
        />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button icon={ClipboardCheck} onClick={onTakeAttendance}>Take attendance</Button>
        <Button variant="secondary" icon={Users} onClick={onOpenMembers}>View members</Button>
        <Button variant="secondary" icon={Calendar} onClick={onOpenEvents}>Church events</Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <SectionHeader
            title="Attendance"
            subtitle="People present at the last six services"
          />
          {trend.length === 0 ? (
            <EmptyState
              icon={ClipboardCheck}
              title="No attendance yet"
              description="Take attendance on Sunday and the trend will appear here."
              actionLabel="Take attendance"
              onAction={onTakeAttendance}
            />
          ) : (
            <div className="space-y-3">
              {trend.map((entry) => (
                <div key={`${entry.date}-${entry.serviceType}`} className="flex items-center gap-3">
                  <div className="w-24 shrink-0 text-caption text-ink-muted">
                    {prettyDate(entry.date)}
                  </div>
                  <div className="flex-1 h-2.5 rounded-full bg-surface-sunken overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-500"
                      style={{ width: `${Math.max(4, Math.round((entry.count / maxTrend) * 100))}%` }}
                    />
                  </div>
                  <div className="w-10 text-right text-caption font-bold text-ink">{entry.count}</div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <SectionHeader title="Coming up" subtitle="Next services and programmes" />
          {upcoming.length === 0 ? (
            <div className="flex items-center gap-2 text-body text-ink-muted py-6">
              <Sparkles size={16} /> Nothing scheduled yet.
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((event) => (
                <button
                  key={event._id}
                  type="button"
                  onClick={onOpenEvents}
                  className="w-full text-left rounded-field border border-slate-200 p-3 hover:border-brand-300 hover:bg-brand-50/40 transition-colors"
                >
                  <p className="text-body font-semibold text-ink truncate">{event.title}</p>
                  <p className="text-caption text-ink-muted mt-0.5">
                    {prettyDate(event.date)} · {event.time}{event.location ? ` · ${event.location}` : ''}
                  </p>
                </button>
              ))}
              <button
                type="button"
                onClick={onOpenEvents}
                className="inline-flex items-center gap-1.5 text-caption font-bold text-brand-600 hover:text-brand-700"
              >
                See all events <ArrowRight size={13} />
              </button>
            </div>
          )}
        </Card>
      </div>

      <Card className="p-5">
        <SectionHeader
          title="Newest members"
          subtitle="The last people added to the directory"
          actionLabel="View all"
          onAction={onOpenMembers}
        />
        {members.length === 0 ? (
          <p className="text-body text-ink-muted py-4">No members yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {members.slice(0, 5).map((member) => (
              <div key={member._id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center font-black text-caption shrink-0">
                    {(member.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-body font-semibold text-ink truncate">{member.name}</p>
                    <p className="text-caption text-ink-muted truncate">{member.phone || member.email || 'No contact yet'}</p>
                  </div>
                </div>
                <Badge tone="neutral">{prettyDate(member.createdAt?.slice(0, 10))}</Badge>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default MinistryDashboard;
