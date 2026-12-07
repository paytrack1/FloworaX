import React, { useCallback, useEffect, useState } from 'react';
import { UserPlus, Trash2, Copy, Check, KeyRound } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button, Card, Input, Badge, SectionHeader } from './ui';
import { ROLE_LABELS } from '../utils/permissions';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://flowora-backend-only.onrender.com';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

// Owner-only. Creates pastor/manager accounts with a temporary password so
// the person can sign in on the normal login screen. No email delivery
// needed, which matters when Resend is not configured.
const TeamManager = () => {
  const { token } = useStore();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'pastor' });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/staff`, { headers: authHeaders(token) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not load your team');
      setStaff(data.staff || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const handleChange = (field) => (e) => {
    setAddError('');
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || form.password.length < 8) {
      setAddError('Enter an email and a password of at least 8 characters.');
      return;
    }
    setAdding(true);
    setAddError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/staff`, {
        method: 'POST',
        headers: authHeaders(token),
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not add this person');
      setCreated({ name: data.staff?.name, email: data.staff?.email, password: form.password, role: data.staff?.role });
      setForm({ name: '', email: '', password: '', role: 'pastor' });
      await load();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (person) => {
    if (!window.confirm(`Remove ${person.name || person.email}? They lose access immediately.`)) return;
    const id = person._id;
    setRemovingId(id);
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/staff/${id}`, {
        method: 'DELETE',
        headers: authHeaders(token),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not remove this person');
      setStaff((prev) => prev.filter((s) => s._id !== id));
      if (created?.email) setCreated(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setRemovingId(null);
    }
  };

  const handleResetPassword = async (person) => {
    const password = window.prompt(
      `New temporary password for ${person.name || person.email} (at least 8 characters):`
    );
    if (password === null) return;
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/staff/${person._id}/password`, {
        method: 'PATCH',
        headers: authHeaders(token),
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not reset this password');
      setCreated({
        name: person.name,
        email: person.email,
        password,
        role: person.role,
      });
      setCopied(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const copyCredentials = async () => {
    if (!created) return;
    const text = `FloworaX team sign-in\nEmail: ${created.email}\nTemporary password: ${created.password}\nOpen ${window.location.origin} and choose "Pastor or staff? Sign in here".`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable; the details are on screen anyway
    }
  };

  return (
    <Card className="p-5 space-y-5">
      <SectionHeader
        title="Team & pastors"
        subtitle="A pastor sees members, attendance, events and messages — never offerings, expenses or reports."
      />

      {created && (
        <div className="rounded-field border border-emerald-200 bg-positive-soft p-4">
          <p className="text-body font-bold text-positive">
            {created.name || created.email} can now sign in.
          </p>
          <p className="text-caption text-ink-secondary mt-1">
            Email: <span className="font-bold">{created.email}</span>
            <br />
            Temporary password: <span className="font-bold">{created.password}</span>
          </p>
          <p className="text-caption text-ink-muted mt-2">
            Share this privately. They sign in on the normal screen under
            &ldquo;Pastor or staff? Sign in here&rdquo;. You can reset it here anytime.
          </p>
          <Button variant="secondary" size="sm" icon={copied ? Check : Copy} onClick={copyCredentials} className="mt-3">
            {copied ? 'Copied' : 'Copy details'}
          </Button>
        </div>
      )}

      <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
        <Input
          label="Full name"
          name="name"
          placeholder="e.g. Pastor John Adeyemi"
          value={form.name}
          onChange={handleChange('name')}
        />
        <Input
          label="Email"
          name="email"
          type="email"
          placeholder="pastor@church.org"
          value={form.email}
          onChange={handleChange('email')}
        />
        <Input
          label="Temporary password"
          name="password"
          type="text"
          placeholder="At least 8 characters"
          value={form.password}
          onChange={handleChange('password')}
        />
        <label className="block">
          <span className="block text-caption font-semibold text-ink-secondary mb-1.5">Role</span>
          <select
            value={form.role}
            onChange={handleChange('role')}
            className="w-full h-11 rounded-field border border-slate-200 bg-surface px-3 text-body text-ink focus:outline-none focus:ring-2 focus:ring-brand-300"
          >
            <option value="pastor">Pastor — no money pages</option>
            <option value="manager">Manager — all data, no billing</option>
          </select>
        </label>
        {addError && <p className="sm:col-span-2 text-caption text-negative font-semibold">{addError}</p>}
        <div className="sm:col-span-2">
          <Button type="submit" icon={UserPlus} loading={adding}>Add to team</Button>
        </div>
      </form>

      <div>
        <p className="text-micro font-bold uppercase tracking-wide text-ink-muted mb-2">Current team</p>
        {loading ? (
          <p className="text-body text-ink-muted py-3">Loading…</p>
        ) : error ? (
          <p className="text-caption text-negative font-semibold py-2">{error}</p>
        ) : staff.length === 0 ? (
          <p className="text-body text-ink-muted py-3">No pastors or staff yet. Only you can sign in.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {staff.map((person) => (
              <div key={person._id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center font-black text-caption shrink-0">
                    {(person.name || person.email || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-body font-semibold text-ink truncate">{person.name || person.email}</p>
                    <p className="text-caption text-ink-muted truncate">{person.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={person.role === 'pastor' ? 'brand' : 'neutral'}>
                    {ROLE_LABELS[person.role] || person.role}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleResetPassword(person)}
                    className="p-2 rounded-lg text-ink-faint hover:text-brand-600 hover:bg-brand-50 transition-colors"
                    aria-label={`Reset password for ${person.name || person.email}`}
                  >
                    <KeyRound size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(person)}
                    disabled={removingId === person._id}
                    className="p-2 rounded-lg text-ink-faint hover:text-negative hover:bg-negative-soft transition-colors disabled:opacity-50"
                    aria-label={`Remove ${person.name || person.email}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

export default TeamManager;
