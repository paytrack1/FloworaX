import React, { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store/useStore';
import { fetchMembers, createMember } from '../api/customers';
import { getTerminology } from '../utils/terminology';
import FSpinner from '../components/FSpinner';
import FAlert from '../components/FAlert';
import {
  Users, UserPlus, Search, X, Phone, Mail, MessageCircle,
  MapPin, CheckCircle2, Link2, CalendarDays,
} from 'lucide-react';

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-NG', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const AVATAR_COLORS = [
  'bg-[#185FA5]', 'bg-violet-500', 'bg-emerald-500',
  'bg-amber-500', 'bg-rose-500', 'bg-cyan-500',
];
const avatarColor = (key) =>
  AVATAR_COLORS[(key?.charCodeAt(0) || 0) % AVATAR_COLORS.length];

const getInitial = (name) => name?.charAt(0)?.toUpperCase() || '?';

const sourceLabel = (source) => {
  if (source === 'public_join') return 'Self-registered';
  return 'Added by admin';
};

// ── Add member modal ──────────────────────────────────────────────────────
const AddMemberModal = ({ onClose, onCreated }) => {
  const { token } = useStore();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', address: '',
    smsOptIn: false, whatsappOptIn: false,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const update = (field, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter the member\u2019s name.');
      return;
    }
    setSaving(true);
    try {
      const created = await createMember(token, {
        name: form.name.trim(),
        email: form.email.trim() || undefined,
        phone: form.phone.trim() || undefined,
        address: form.address.trim() || undefined,
        smsOptIn: form.smsOptIn,
        whatsappOptIn: form.whatsappOptIn,
      });
      onCreated(created);
      onClose();
    } catch (err) {
      setError(err.message || 'Could not add this member.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <div>
            <p className="text-lg font-black text-[#0F172A]">Add a member</p>
            <p className="text-xs text-slate-400 mt-0.5">Only the name is required.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full bg-slate-100 text-slate-500" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-4">
          <label className="block">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Full name</span>
            <input
              autoFocus
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold outline-none focus:border-[#185FA5]"
              placeholder="e.g. Grace Okafor"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Phone</span>
              <input
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
                placeholder="+234 800 000 0000"
              />
            </label>
            <label className="block">
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
                placeholder="optional"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Address</span>
            <input
              value={form.address}
              onChange={(e) => update('address', e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
              placeholder="Street, area, city"
            />
          </label>

          <div className="bg-[#F8FAFF] rounded-2xl border border-slate-100 p-4 space-y-3">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Message consent</p>
            <label className="flex items-center gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.smsOptIn}
                onChange={(e) => update('smsOptIn', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#185FA5] focus:ring-[#185FA5]"
              />
              Can receive SMS updates
            </label>
            <label className="flex items-center gap-2.5 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.whatsappOptIn}
                onChange={(e) => update('whatsappOptIn', e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#185FA5] focus:ring-[#185FA5]"
              />
              Can receive WhatsApp updates
            </label>
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-4 rounded-2xl bg-[#185FA5] text-white font-black text-sm disabled:opacity-60 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {saving ? <FSpinner size="sm" /> : <><UserPlus size={17} /> Add member</>}
          </button>
        </form>
      </div>
    </div>
  );
};

// ── Member detail drawer ──────────────────────────────────────────────────
const MemberDrawer = ({ member, onClose }) => {
  if (!member) return null;
  const digits = member.phone?.replace(/\D/g, '');

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl w-full max-w-lg shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        style={{ animation: 'slideUp .25s ease-out' }}
      >
        <style>{`@keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>

        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-[#E2E8F0] rounded-full" />
        </div>

        <div className="px-6 pt-3 pb-5 flex items-center gap-4 border-b border-[#F1F5F9]">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0 ${avatarColor(member.name)}`}>
            {getInitial(member.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[#0F172A] font-black text-base truncate">{member.name}</p>
            {member.phone && <p className="text-[#94A3B8] text-xs mt-0.5 truncate">{member.phone}</p>}
            {member.email && <p className="text-[#94A3B8] text-xs mt-0.5 truncate">{member.email}</p>}
          </div>
          <button onClick={onClose} className="text-[#94A3B8] p-2" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-3">
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center flex-shrink-0">
              <CalendarDays size={15} />
            </span>
            <span>Joined {formatDate(member.createdAt)}</span>
          </div>
          {member.address && (
            <div className="flex items-start gap-2.5 text-sm text-slate-600">
              <span className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center flex-shrink-0">
                <MapPin size={15} />
              </span>
              <span className="pt-1.5">{member.address}</span>
            </div>
          )}
          <div className="flex items-center gap-2.5 text-sm text-slate-600">
            <span className="w-8 h-8 rounded-xl bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center flex-shrink-0">
              <Link2 size={15} />
            </span>
            <span>{sourceLabel(member.source)}</span>
          </div>
          {(member.smsOptIn || member.whatsappOptIn) && (
            <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 size={14} />
              {[member.smsOptIn && 'SMS', member.whatsappOptIn && 'WhatsApp'].filter(Boolean).join(' + ')} consent on
            </div>
          )}
        </div>

        <div className="px-6 pb-8 flex gap-3">
          {member.email && (
            <a href={`mailto:${member.email}`} className="flex-1 py-3 bg-[#EEF4FF] text-[#185FA5] rounded-xl font-bold text-sm text-center inline-flex items-center justify-center gap-1.5">
              <Mail size={15} /> Email
            </a>
          )}
          {member.phone && (
            <a href={`tel:${member.phone}`} className="flex-1 py-3 bg-green-50 text-green-700 rounded-xl font-bold text-sm text-center inline-flex items-center justify-center gap-1.5">
              <Phone size={15} /> Call
            </a>
          )}
          {digits && (
            <a href={`https://wa.me/${digits}`} target="_blank" rel="noreferrer" className="flex-1 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-sm text-center inline-flex items-center justify-center gap-1.5">
              <MessageCircle size={15} /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────
const Customers = () => {
  const { token } = useStore();
  const terms = getTerminology();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!token) { setLoading(false); return; }
      try {
        const data = await fetchMembers(token);
        setMembers(data);
      } catch (err) {
        setError(err.message || 'Failed to load members.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  const filtered = useMemo(() => {
    const list = members.filter((m) =>
      !search ||
      m.name?.toLowerCase().includes(search.toLowerCase()) ||
      m.email?.toLowerCase().includes(search.toLowerCase()) ||
      m.phone?.includes(search)
    );
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [members, search, sortBy]);

  const joinedThisMonth = members.filter((m) => {
    if (!m.createdAt) return false;
    const d = new Date(m.createdAt);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const selfRegistered = members.filter((m) => m.source === 'public_join').length;

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-32">
      {/* Header */}
      <div className="p-6 bg-white border-b border-[#E2E8F0] shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-black text-[#0F172A]">{terms.customerPlural}</h1>
            <p className="text-[#94A3B8] text-xs font-medium mt-1">
              Everyone who calls your church home
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-2 bg-[#185FA5] text-white px-4 py-2.5 rounded-xl font-black text-xs active:scale-95 transition-all flex-shrink-0"
          >
            <UserPlus size={15} /> Add member
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="p-6 grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm text-center">
          <p className="font-black text-2xl text-[#185FA5]">{members.length}</p>
          <p className="text-[#94A3B8] text-[11px] font-semibold uppercase mt-1">Members</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm text-center">
          <p className="font-black text-2xl text-[#0F172A]">{joinedThisMonth}</p>
          <p className="text-[#94A3B8] text-[11px] font-semibold uppercase mt-1">New this month</p>
        </div>
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 shadow-sm text-center">
          <p className="font-black text-2xl text-emerald-600">{selfRegistered}</p>
          <p className="text-[#94A3B8] text-[11px] font-semibold uppercase mt-1">Self-registered</p>
        </div>
      </div>

      {/* Search + sort */}
      <div className="px-6 mb-4 flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or phone..."
            className="w-full border border-[#E2E8F0] rounded-xl pl-9 pr-4 py-2.5 text-sm outline-none focus:border-[#185FA5] bg-white"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border border-[#E2E8F0] rounded-xl px-3 py-2.5 text-xs font-bold text-[#64748B] outline-none bg-white"
        >
          <option value="newest">Newest</option>
          <option value="name">A–Z</option>
        </select>
      </div>

      {/* List */}
      <div className="px-6">
        {loading ? (
          <div className="flex justify-center py-16">
            <FSpinner size="md" message="Loading members" />
          </div>
        ) : error ? (
          <FAlert type="error" message={error} onDismiss={() => setError('')} />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#EEF4FF] flex items-center justify-center text-[#185FA5]">
              <Users size={26} />
            </div>
            <p className="text-[#94A3B8] text-sm font-medium">
              {search ? 'No members match your search.' : 'No members yet.'}
            </p>
            <p className="text-[#CBD5E1] text-xs text-center max-w-xs">
              {search
                ? 'Try a different name or phone number.'
                : 'Add your first member, or share your church join link so people can register themselves.'}
            </p>
            {!search && (
              <button
                onClick={() => setShowAdd(true)}
                className="mt-1 inline-flex items-center gap-2 bg-[#185FA5] text-white px-4 py-2.5 rounded-xl font-black text-xs"
              >
                <UserPlus size={15} /> Add member
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((m) => (
              <button
                key={m._id || m.email || m.name}
                onClick={() => setSelected(m)}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex items-center gap-3 shadow-sm text-left w-full active:scale-[0.99] transition-transform"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 text-white font-black text-sm ${avatarColor(m.name)}`}>
                  {getInitial(m.name)}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[#0F172A] font-bold text-sm truncate">{m.name}</p>
                  <p className="text-[#94A3B8] text-xs font-medium mt-0.5 truncate">
                    {m.phone || m.email || 'No contact details'}
                  </p>
                  <p className="text-[#CBD5E1] text-[11px] font-medium mt-0.5">
                    Joined {formatDate(m.createdAt)}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    m.source === 'public_join'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {m.source === 'public_join' ? 'Self' : 'Admin'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {showAdd && (
        <AddMemberModal
          onClose={() => setShowAdd(false)}
          onCreated={(created) => setMembers((prev) => [created, ...prev])}
        />
      )}

      <MemberDrawer member={selected} onClose={() => setSelected(null)} />
    </div>
  );
};

export default Customers;
