import React, { useState } from "react";

const CHURCH_SIZES = [
  { value: "church_under_150", label: "Under 150 members" },
  { value: "church_150_300", label: "150 – 300 members" },
  { value: "church_300_800", label: "300 – 800 members" },
  { value: "church_over_800", label: "Over 800 members" },
];

const Waitlist = () => {
  const [form, setForm] = useState({ name: "", email: "", businessType: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";
      const res = await fetch(backendUrl + "/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to join waitlist");
      setSent(true);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFF] px-6 py-16">
      <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#E2E8F0] p-8 shadow-sm">
        <h1 className="text-3xl font-black text-[#0F172A] mb-2">Join the church waitlist</h1>
        <p className="text-sm text-[#64748B] mb-8">
          FloworaX is opening to churches in batches so every church gets a proper setup.
          Leave your details and we will contact you when it is your turn.
        </p>

        {sent ? (
          <div className="rounded-2xl bg-green-50 border border-green-200 p-4 text-green-700 text-sm font-medium">
            You&rsquo;re on the list. We&rsquo;ll email you when your church can come on board.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Your name</span>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#185FA5]"
              />
            </label>
            <label className="block">
              <span className="text-xs font-bold uppercase tracking-[0.3em] text-slate-500">Church size</span>
              <select
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                className="mt-2 w-full rounded-2xl border border-[#E2E8F0] px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white"
              >
                <option value="">Select church size</option>
                {CHURCH_SIZES.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </label>

            {error && (
              <p className="text-sm text-red-600 font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#185FA5] text-white py-3 rounded-2xl font-black text-sm active:scale-95 transition-transform disabled:opacity-60"
            >
              {loading ? "Joining..." : "Join the waitlist"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Waitlist;
