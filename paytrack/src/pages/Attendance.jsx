import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { fetchMembers } from '../api/customers';
import {
  fetchAttendance, fetchAttendanceSummary, saveAttendance, deleteAttendance,
} from '../api/attendance';
import FSpinner from '../components/FSpinner';
import FAlert from '../components/FAlert';
import {
  ClipboardCheck, CalendarDays, Users, UserPlus, Search, X,
  Check, TrendingUp, Trash2, ChevronRight, Sparkles,
} from 'lucide-react';

const SERVICE_TYPES = [
  'Sunday Service',
  'Midweek Service',
  'Prayer Meeting',
  'Bible Study',
  'Special Programme',
  'Other',
];

const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-NG', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
  });
};

const formatShortDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
};

const getInitial = (name) => name?.charAt(0)?.toUpperCase() || '?';

const AVATAR_COLORS = [
  'bg-[#185FA5]', 'bg-violet-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-cyan-500',
];
const avatarColor = (key) =>
  AVATAR_COLORS[(key?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

// ── Record / edit sheet ───────────────────────────────────────────────────
const AttendanceSheet = ({ members, session, onClose, onSaved }) => {
  const { token } = useStore();
  const editing = Boolean(session?.id);
  const [date, setDate] = useState(session?.date || localToday());
  const [serviceType, setServiceType] = useState(session?.serviceType || 'Sunday Service');
  const [selectedIds, setSelectedIds] = useState(() => [...(session?.memberIds || [])].map(String));
  const [visitors, setVisitors] = useState(String(session?.visitors ?? ''));
  const [notes, setNotes] = useState(session?.notes || '');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter((m) =>
      m.name?.toLowerCase().includes(q) ||
      m.phone?.includes(search.trim()) ||
      m.email?.toLowerCase().includes(q)
    );
  }, [members, search]);

  const selectedCount = selectedIds.length;
  const visitorCount = Number(visitors) || 0;
  const total = selectedCount + visitorCount;

  const toggle = (id) => {
    setError('');
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      filteredMembers.forEach((m) => { if (m._id) next.add(String(m._id)); });
      return [...next];
    });
  };

  const clearAll = () => setSelectedIds([]);

  const submit = async (e) => {
    e.preventDefault();
    if (!serviceType.trim()) {
      setError('Choose or type the service name.');
      return;
    }
    if (!date) {
      setError('Choose the date of the service.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveAttendance(token, {
        id: session?.id,
        date,
        serviceType: serviceType.trim(),
        memberIds: selectedIds,
        visitors: visitorCount,
        notes,
      });
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save this attendance record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!session?.id) return;
    if (!window.confirm(`Delete attendance for ${formatDate(session.date)}? This cannot be undone.`)) return;
    setDeleting(true);
    setError('');
    try {
      await deleteAttendance(token, session.id);
      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not delete this record.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-start justify-between sticky top-0 bg-white z-10">
          <div>
            <p className="text-lg font-black text-[#0F172A]">
              {editing ? 'Edit attendance' : 'Take attendance'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Tick everyone who was present. Visitors can be counted without adding them first.
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-100 text-slate-500" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Date</span>
              <input
                type="date"
                value={date}
                max={localToday()}
                onChange={(e) => { setError(''); setDate(e.target.value); }}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-[#185FA5]"
              />
            </label>
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Service</span>
              <input
                list="attendance-service-types"
                value={serviceType}
                onChange={(e) => { setError(''); setServiceType(e.target.value); }}
                placeholder="e.g. Sunday Service"
                className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-[#185FA5]"
              />
              <datalist id="attendance-service-types">
                {SERVICE_TYPES.map((type) => <option key={type} value={type} />)}
              </datalist>
            </label>
          </div>

          <div className="rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-3 bg-[#F8FAFF] border-b border-slate-100 flex items-center gap-2">
              <Search size={15} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
              <span className="text-[10px] font-black uppercase tracking-widest text-[#185FA5]">
                {selectedCount} selected
              </span>
            </div>

            {members.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Users size={22} className="mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-500">No members yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  You can still save this service with visitor numbers only.
                </p>
              </div>
            ) : (
              <>
                <div className="px-4 py-2 flex items-center gap-3 border-b border-slate-50">
                  <button
                    type="button"
                    onClick={selectAllVisible}
                    className="text-[11px] font-black text-[#185FA5] hover:underline"
                  >
                    Select all{search ? ' matching' : ''}
                  </button>
                  <span className="text-slate-200">|</span>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-[11px] font-bold text-slate-500 hover:underline"
                  >
                    Clear
                  </button>
                  <span className="ml-auto text-[11px] text-slate-400">
                    {filteredMembers.length} member{filteredMembers.length === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-slate-50">
                  {filteredMembers.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-slate-400">
                      No member matches “{search}”.
                    </p>
                  ) : filteredMembers.map((m) => {
                    const id = String(m._id);
                    const checked = selectedIds.includes(id);
                    return (
                      <label
                        key={id}
                        className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors ${checked ? 'bg-[#EEF4FF]' : 'hover:bg-slate-50'}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggle(id)}
                          className="h-4 w-4 rounded border-slate-300 text-[#185FA5] focus:ring-[#185FA5]"
                        />
                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-black flex-shrink-0 ${avatarColor(m.name)}`}>
                          {getInitial(m.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-[#0F172A] truncate">{m.name}</span>
                          {m.phone && <span className="block text-[11px] text-slate-400 truncate">{m.phone}</span>}
                        </span>
                        {checked && <Check size={15} className="text-[#185FA5] flex-shrink-0" />}
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Visitors / first-timers
              </span>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={visitors}
                onChange={(e) => { setError(''); setVisitors(e.target.value); }}
                placeholder="0"
                className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
              />
            </label>
            <div className="rounded-2xl bg-[#F8FAFF] border border-slate-100 px-4 py-3 flex flex-col justify-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Total present</p>
              <p className="text-2xl font-black text-[#185FA5] leading-tight">{total}</p>
              <p className="text-[11px] text-slate-400">{selectedCount} members + {visitorCount} visitors</p>
            </div>
          </div>

          <label className="block">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Notes (optional)</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="e.g. Guest minister, heavy rain, combined service"
              className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#185FA5] resize-none"
            />
          </label>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            {editing && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting || saving}
                className="px-4 rounded-2xl border border-red-200 text-red-600 font-bold text-sm inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                <Trash2 size={15} /> Delete
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl border border-slate-200 text-slate-600 font-bold text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || deleting}
              className="flex-[1.4] py-3.5 rounded-2xl bg-[#185FA5] text-white font-black text-sm disabled:opacity-60 active:scale-95 transition-all inline-flex items-center justify-center gap-2"
            >
              {saving ? <FSpinner size="sm" /> : <><ClipboardCheck size={17} /> {editing ? 'Save changes' : 'Save attendance'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────
const Attendance = () => {
  const { token, setActiveTab } = useStore();
  const [sessions, setSessions] = useState([]);
  const [summary, setSummary] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sheetSession, setSheetSession] = useState(null); // null = closed, {} = new
  const [showSheet, setShowSheet] = useState(false);

  const load = async () => {
    if (!token) {
      setLoading(false);
      setError('Please sign in again to load attendance.');
      return;
    }
    try {
      const [sessionList, summaryData, memberList] = await Promise.all([
        fetchAttendance(token),
        fetchAttendanceSummary(token).catch(() => null),
        fetchMembers(token).catch(() => []),
      ]);
      setSessions(sessionList);
      setSummary(summaryData);
      setMembers(memberList);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(); 
  }, [token]);

  const openNew = () => { setSheetSession(null); setShowSheet(true); };

  const openEdit = (session) => {
    setSheetSession({
      id: session._id || session.id,
      date: session.date,
      serviceType: session.serviceType,
      memberIds: session.memberIds || [],
      visitors: session.visitors || 0,
      notes: session.notes || '',
    });
    setShowSheet(true);
  };

  const trendMax = Math.max(
    1,
    ...(summary?.trend || []).map((point) => Number(point.count) || 0)
  );

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-32">
      {/* Header */}
      <div className="px-6 py-6 bg-white border-b border-[#E2E8F0] shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-[#0F172A]">Attendance</h1>
            <p className="text-[#94A3B8] text-xs font-medium mt-1">
              Know who is in church each week — and how the numbers are trending.
            </p>
          </div>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 bg-[#185FA5] text-white px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 transition-all flex-shrink-0"
          >
            <ClipboardCheck size={15} /> Take attendance
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {loading ? (
          <div className="flex justify-center py-16">
            <FSpinner size="md" message="Loading attendance" />
          </div>
        ) : error ? (
          <>
            <FAlert type="error" message={error} onDismiss={() => setError('')} />
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-6 text-center">
              <p className="text-sm text-slate-500">
                Attendance records will appear here as soon as the API is available.
              </p>
              <button onClick={load} className="mt-3 text-xs font-black text-[#185FA5] hover:underline">
                Try again
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <Users size={14} />
                  <p className="text-[10px] font-bold uppercase tracking-wider">Last service</p>
                </div>
                <p className="font-black text-3xl text-[#185FA5] mt-2">
                  {summary?.lastSession?.count ?? '—'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {summary?.lastSession
                    ? `${formatShortDate(summary.lastSession.date)} · ${summary.lastSession.serviceType}`
                    : 'No attendance recorded yet'}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <TrendingUp size={14} />
                  <p className="text-[10px] font-bold uppercase tracking-wider">Recent average</p>
                </div>
                <p className="font-black text-3xl text-[#0F172A] mt-2">
                  {summary?.averageLastEight ?? 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Across the last 8 services</p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <CalendarDays size={14} />
                  <p className="text-[10px] font-bold uppercase tracking-wider">This month</p>
                </div>
                <p className="font-black text-3xl text-[#0F172A] mt-2">
                  {summary?.servicesThisMonth ?? 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {summary?.averageThisMonth
                    ? `${summary.averageThisMonth} average per service`
                    : 'services recorded'}
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <Sparkles size={14} />
                  <p className="text-[10px] font-bold uppercase tracking-wider">First-timers</p>
                </div>
                <p className="font-black text-3xl text-emerald-600 mt-2">
                  {summary?.visitorsThisMonth ?? 0}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Visitors this month</p>
              </div>
            </div>

            {/* Trend */}
            {summary?.trend?.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-black text-[#0F172A] text-sm">Recent services</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Total present
                  </p>
                </div>
                <div className="flex items-end justify-between gap-2 h-32">
                  {summary.trend.map((point, index) => {
                    const height = Math.max(6, Math.round((Number(point.count) / trendMax) * 100));
                    return (
                      <div key={`${point.date}-${index}`} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                        <span className="text-[10px] font-black text-[#185FA5]">{point.count}</span>
                        <div
                          className="w-full max-w-[34px] rounded-t-lg bg-[#185FA5]/85"
                          style={{ height: `${height}%` }}
                          title={`${formatDate(point.date)} · ${point.serviceType}: ${point.count}`}
                        />
                        <span className="text-[9px] font-semibold text-slate-400 whitespace-nowrap">
                          {formatShortDate(point.date)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Recent sessions */}
            <div>
              <div className="flex items-center justify-between mb-2 px-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Recent records
                </p>
                <span className="text-[11px] text-slate-400">{sessions.length} saved</span>
              </div>

              {sessions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 flex flex-col items-center gap-3 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] flex items-center justify-center text-[#185FA5]">
                    <ClipboardCheck size={26} />
                  </div>
                  <p className="text-sm font-bold text-slate-600">No attendance recorded yet</p>
                  <p className="text-xs text-slate-400 max-w-xs">
                    Take attendance after your next service. Everyone you tick, plus the visitors you count, becomes a record you can look back on.
                  </p>
                  {members.length === 0 && (
                    <button
                      onClick={() => setActiveTab('customers')}
                      className="mt-1 inline-flex items-center gap-2 text-xs font-black text-[#185FA5] hover:underline"
                    >
                      <UserPlus size={14} /> Add members first
                    </button>
                  )}
                  <button
                    onClick={openNew}
                    className="mt-1 inline-flex items-center gap-2 bg-[#185FA5] text-white px-4 py-2.5 rounded-xl font-black text-xs"
                  >
                    <ClipboardCheck size={15} /> Take attendance
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {sessions.map((session) => {
                    const id = session._id || session.id;
                    return (
                      <button
                        key={id}
                        onClick={() => openEdit(session)}
                        className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm flex items-center gap-3 text-left w-full active:scale-[0.99] transition-transform"
                      >
                        <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center flex-shrink-0">
                          <CalendarDays size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#0F172A] truncate">{session.serviceType}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(session.date)}</p>
                          {session.notes && (
                            <p className="text-[11px] text-slate-400 mt-0.5 truncate">{session.notes}</p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="font-black text-xl text-[#0F172A] leading-none">{session.presentCount}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                            present
                          </p>
                          {session.visitors > 0 && (
                            <p className="text-[10px] font-semibold text-emerald-600 mt-0.5">
                              +{session.visitors} visitor{session.visitors === 1 ? '' : 's'}
                            </p>
                          )}
                        </div>
                        <ChevronRight size={16} className="text-slate-300 flex-shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {showSheet && (
        <AttendanceSheet
          members={members}
          session={sheetSession}
          onClose={() => setShowSheet(false)}
          onSaved={load}
        />
      )}
    </div>
  );
};

export default Attendance;
