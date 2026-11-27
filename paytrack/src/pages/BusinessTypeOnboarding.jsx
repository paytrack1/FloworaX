import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import FSpinner from '../components/FSpinner';
import { CHURCH_MODULES } from '../store/modules';
import { Users, HandCoins, Calendar, MessageCircle, BarChart2, ClipboardCheck } from 'lucide-react';

// The only onboarding FloworaX has: set up the church workspace.
// Every account is a church account, so there is no business-type picker and
// no module checklist — the church module set is assigned automatically.
const WHAT_YOU_GET = [
  { icon: Users,        label: 'Member directory',  description: 'Names, phones, and follow-up notes in one list.' },
  { icon: ClipboardCheck, label: 'Attendance register', description: 'Mark who was present and count visitors each service.' },
  { icon: HandCoins,    label: 'Offering records',  description: 'Tithe, offering, building fund and more.' },
  { icon: Calendar,     label: 'Events & services', description: 'Plan services and register attendees.' },
  { icon: MessageCircle, label: 'Member messages',  description: 'Send SMS or WhatsApp to the whole church.' },
  { icon: BarChart2,    label: 'Giving reports',    description: 'See income and expenses without a spreadsheet.' },
];

const ChurchSetup = () => {
  const { user, updateBusinessProfile, setActiveTab } = useStore();
  const [form, setForm] = useState({
    businessName: user?.businessName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    logo: user?.profileImage || '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setForm((prev) => ({ ...prev, logo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleContinue = async () => {
    const missing = ['businessName', 'phone', 'address'].filter(
      (field) => !form[field]?.toString().trim()
    );
    if (missing.length > 0) {
      setError('Please add your church name, phone number and address.');
      return;
    }

    setLoading(true);
    try {
      await updateBusinessProfile({
        businessName: form.businessName.trim(),
        businessType: 'church',
        modules: CHURCH_MODULES,
        phone: form.phone.trim(),
        address: form.address.trim(),
        currency: 'NGN',
        timezone: 'Africa/Lagos',
        profileImage: form.logo,
      });
      setActiveTab('home');
    } catch (err) {
      console.error('Church profile save failed:', err);
      setError(err.message || 'Unable to save your church profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] flex flex-col">
      <div className="mx-auto w-full max-w-4xl px-6 py-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-[#185FA5] text-white text-3xl font-black mb-4">
            FL
          </div>
          <p className="text-sm font-bold text-[#2F5FB3] uppercase tracking-[0.3em] mb-3">
            Church setup
          </p>
          <h1 className="text-3xl lg:text-4xl font-black text-[#0F172A] mb-4">
            Set up your church
          </h1>
          <p className="max-w-xl mx-auto text-[#64748B] text-sm leading-relaxed">
            Two minutes now means your member list, offerings and reports are ready
            the first time you sit down to use them.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Church name</span>
              <input
                value={form.businessName}
                onChange={(e) => handleChange('businessName', e.target.value)}
                className="mt-2 w-full rounded-3xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
                placeholder="e.g. Grace Assembly Ministries"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Phone</span>
                <input
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="mt-2 w-full rounded-3xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
                  placeholder="+234 800 000 0000"
                />
              </label>
              <label className="block">
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Email</span>
                <input
                  value={user?.email || ''}
                  disabled
                  className="mt-2 w-full rounded-3xl border border-[#E2E8F0] bg-[#F8FAFF] px-4 py-3 text-sm text-slate-500 outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Church address</span>
              <textarea
                value={form.address}
                onChange={(e) => handleChange('address', e.target.value)}
                rows={3}
                className="mt-2 w-full rounded-3xl border border-[#E2E8F0] bg-white px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
                placeholder="Street, city, state"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#E2E8F0] bg-white px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Currency</span>
                <p className="mt-1 text-sm font-bold text-[#0F172A]">Nigerian Naira (₦)</p>
              </div>
              <div className="rounded-3xl border border-[#E2E8F0] bg-white px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Timezone</span>
                <p className="mt-1 text-sm font-bold text-[#0F172A]">Africa/Lagos</p>
              </div>
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between sm:items-center">
              <p className="text-sm text-[#64748B]">You can update these details later in Settings.</p>
              <button
                onClick={handleContinue}
                disabled={loading}
                className="w-full sm:w-auto bg-[#185FA5] text-white px-6 py-3 rounded-2xl font-black text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
              >
                {loading ? <FSpinner size="sm" /> : 'Open my church dashboard'}
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400 font-bold mb-4">Church logo</p>
              <div className="flex items-center justify-center rounded-3xl border border-dashed border-[#CBD5E1] bg-[#F8FAFF] h-44">
                {form.logo ? (
                  <img src={form.logo} alt="Church logo" className="h-full object-contain" />
                ) : (
                  <div className="text-center text-sm text-slate-500 px-4">
                    Upload your logo so the dashboard and reports feel like your church.
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="mt-4 w-full text-sm text-slate-500" />
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400 font-bold mb-4">Included</p>
              <ul className="space-y-4">
                {WHAT_YOU_GET.map(({ icon: Icon, label, description }) => (
                  <li key={label} className="flex items-start gap-3">
                    <span className="mt-0.5 w-8 h-8 shrink-0 rounded-xl bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center">
                      <Icon size={16} />
                    </span>
                    <span>
                      <span className="block text-sm font-bold text-[#0F172A]">{label}</span>
                      <span className="block text-xs text-[#64748B] mt-0.5">{description}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChurchSetup;
