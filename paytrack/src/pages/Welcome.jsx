import React, { useState } from 'react';
import {
  Check, ChevronDown, Users, HandCoins, Calendar, MessageCircle,
  BarChart2, ClipboardList, HeartHandshake, Smartphone, Lock, ClipboardCheck,
} from 'lucide-react';

const PROBLEMS = [
  {
    icon: ClipboardList,
    title: 'Member records live in three places',
    body: 'A notebook at the back, a WhatsApp group, and a spreadsheet only one person can open. Nobody has the full picture.',
  },
  {
    icon: HandCoins,
    title: 'Offering records are hard to trust',
    body: 'Counted cash, transfer alerts and pledge cards never quite reconcile, and last month\u2019s figures are guesswork.',
  },
  {
    icon: HeartHandshake,
    title: 'First-timers slip through',
    body: 'Someone visits on Sunday, fills a card, and nobody follows up by Wednesday because the card is in a drawer.',
  },
  {
    icon: Smartphone,
    title: 'Reaching the church costs too much',
    body: 'Sending one announcement means copying numbers into a personal phone and hoping everyone gets it.',
  },
];

const MODULES = [
  { icon: Users, title: 'Members', body: 'One directory for members, first-timers and follow-up notes. Members can also register themselves through your church link.' },
  { icon: ClipboardCheck, title: 'Attendance', body: 'Tick who was present after each service, count visitors, and see the weekly trend without a paper register.' },
  { icon: HandCoins, title: 'Offerings', body: 'Record tithes, offerings, seeds and building-fund giving in seconds, by cash, transfer or POS.' },
  { icon: Calendar, title: 'Events', body: 'Plan services and special programmes, then share one registration link for attendees.' },
  { icon: MessageCircle, title: 'Messages', body: 'Send an SMS or WhatsApp announcement to the whole church, with consent recorded per member.' },
  { icon: BarChart2, title: 'Reports', body: 'Giving and expense reports you can open at the next trustee meeting, without rebuilding a spreadsheet.' },
];

const FAQS = [
  {
    q: 'Is FloworaX only for churches?',
    a: 'Yes. FloworaX is built for churches and ministries only. We do not sell a generic business tool with a church label on it \u2014 every screen, word and report is designed for church administration.',
  },
  {
    q: 'What does it cost?',
    a: 'There is a 30-day free trial, no card required. After that it is \u20a615,000 per month for churches up to 300 members, or \u20a630,000 per month up to 800 members. Pay yearly and you get two months free.',
  },
  {
    q: 'We already have a church database. Can we move it?',
    a: 'Yes. You can import your member list from a spreadsheet, and we will help you clean up duplicates before you go live. Your giving history can be imported as opening records.',
  },
  {
    q: 'Who can see the giving records?',
    a: 'Only the people you allow. You can keep finance access with the pastor and treasurer, while ushers and department leaders see members and events without seeing amounts.',
  },
  {
    q: 'Does it work on the phones my team already has?',
    a: 'FloworaX works in any browser on a phone, tablet or laptop. There is nothing to install, and the screens are designed for one-handed use on a phone.',
  },
  {
    q: 'What happens to our data if we stop paying?',
    a: 'Your records remain yours. You can export members and giving records to CSV at any time, including during the trial.',
  },
];

const Welcome = ({ onGetStarted, onSignIn }) => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="min-h-screen bg-white">
      {/* --- NAV --- */}
      <nav className="px-6 lg:px-10 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-[#185FA5] rounded-xl flex items-center justify-center text-white font-black text-sm">
            FL
          </div>
          <div>
            <span className="font-black text-[#0F172A] text-lg tracking-tight block leading-none">FloworaX</span>
            <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#185FA5]">For churches</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onSignIn}
            className="text-[#185FA5] font-bold text-sm px-4 py-2 rounded-xl hover:bg-[#F1F5F9] transition-colors"
          >
            Sign in
          </button>
          <button
            onClick={onGetStarted}
            className="hidden sm:inline-flex bg-[#185FA5] text-white font-bold text-sm px-4 py-2.5 rounded-xl hover:bg-[#124B84] transition-colors"
          >
            Start free trial
          </button>
        </div>
      </nav>

      {/* --- HERO --- */}
      <section className="px-6 lg:px-10 pt-10 pb-20 max-w-6xl mx-auto">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#EEF4FF] text-[#185FA5] text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#185FA5]" />
              Built for Nigerian churches
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-[#0F172A] leading-[1.1] tracking-tight mb-5">
              Run your church from one place.
            </h1>
            <p className="text-[#64748B] text-base lg:text-lg leading-relaxed max-w-md mb-8">
              Keep your member list, record every offering, plan services, and message the
              whole church &mdash; without notebooks, spreadsheets, or five different apps.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onGetStarted}
                className="bg-[#185FA5] text-white px-7 py-4 rounded-2xl font-black text-sm shadow-lg shadow-blue-200 active:scale-95 transition-all"
              >
                Start 30-day free trial
              </button>
              <button
                onClick={onSignIn}
                className="bg-[#F1F5F9] text-[#0F172A] px-7 py-4 rounded-2xl font-black text-sm active:scale-95 transition-all"
              >
                Sign in
              </button>
            </div>
            <p className="text-[#94A3B8] text-xs font-medium mt-4">
              No card required &middot; Set up in one sitting &middot; Cancel anytime
            </p>
          </div>

          {/* Signature: church dashboard preview */}
          <div className="bg-[#F8FAFF] rounded-3xl border border-[#E2E8F0] p-6 lg:p-7">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Grace Assembly</p>
                <p className="text-sm font-black text-[#0F172A] mt-0.5">This month</p>
              </div>
              <div className="flex items-center gap-1.5 bg-white border border-[#E2E8F0] rounded-full px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <span className="text-[10px] font-bold text-slate-500">Live</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {[
                { label: 'Members', value: '412', tone: 'text-[#0F172A]' },
                { label: 'Offerings', value: '\u20a61.24m', tone: 'text-[#185FA5]' },
                { label: 'Expenses', value: '\u20a6385k', tone: 'text-[#0F172A]' },
                { label: 'Upcoming events', value: '3', tone: 'text-[#0F172A]' },
              ].map(({ label, value, tone }) => (
                <div key={label} className="bg-white rounded-2xl border border-[#E2E8F0] px-4 py-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
                  <p className={`text-lg font-black mt-0.5 ${tone}`}>{value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Recent giving</p>
              <ul className="space-y-2.5">
                {[
                  { name: 'Sunday offering', amount: '\u20a6482,000' },
                  { name: 'Tithe', amount: '\u20a6310,500' },
                  { name: 'Building fund', amount: '\u20a6150,000' },
                ].map((row) => (
                  <li key={row.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#475569]">
                      <span className="w-6 h-6 rounded-lg bg-[#EEF4FF] text-[#185FA5] flex items-center justify-center">
                        <HandCoins size={12} />
                      </span>
                      {row.name}
                    </span>
                    <span className="text-xs font-black text-[#0F172A] tabular-nums">{row.amount}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* --- WHO IT'S FOR --- */}
      <section className="px-6 lg:px-10 py-16 bg-[#F8FAFF]">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[#185FA5] text-xs font-black uppercase tracking-[0.25em] mb-3">Who it&rsquo;s for</p>
          <h2 className="text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight mb-4">
            Built for the church that has outgrown a notebook
          </h2>
          <p className="text-[#64748B] text-sm leading-relaxed max-w-xl mx-auto">
            FloworaX is made for growing churches of roughly 150 to 800 members, where a
            volunteer team handles administration and nobody has time for a complicated system.
          </p>
          <div className="grid gap-3 sm:grid-cols-3 mt-8 text-left">
            {[
              'One administrator can keep it running',
              'Works on the phones your team already uses',
              'Priced for a church budget, not an enterprise one',
            ].map((item) => (
              <div key={item} className="bg-white rounded-2xl border border-[#E2E8F0] px-4 py-4 flex items-start gap-2.5">
                <Check size={16} className="text-[#185FA5] flex-shrink-0 mt-0.5" />
                <span className="text-sm font-semibold text-[#475569]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- PROBLEMS --- */}
      <section className="px-6 lg:px-10 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[#185FA5] text-xs font-black uppercase tracking-[0.25em] mb-3">The problem</p>
          <h2 className="text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight max-w-lg mx-auto">
            Church admin shouldn&rsquo;t depend on one person&rsquo;s notebook
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {PROBLEMS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-sm">
              <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] flex items-center justify-center mb-4">
                <Icon size={20} className="text-[#185FA5]" />
              </div>
              <p className="font-black text-[#0F172A] text-base mb-2">{title}</p>
              <p className="text-[#64748B] text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- MODULES --- */}
      <section className="px-6 lg:px-10 py-20 bg-[#F8FAFF]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#185FA5] text-xs font-black uppercase tracking-[0.25em] mb-3">Inside FloworaX</p>
            <h2 className="text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight">
              Six jobs, one dashboard
            </h2>
            <p className="text-[#64748B] text-sm mt-3 max-w-md mx-auto">
              No add-ons to configure. Every church account gets the same complete set.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-white rounded-3xl border border-[#E2E8F0] p-6 shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[#EEF4FF] flex items-center justify-center mb-4">
                  <Icon size={20} className="text-[#185FA5]" />
                </div>
                <p className="font-black text-[#0F172A] text-base mb-2">{title}</p>
                <p className="text-[#64748B] text-sm leading-relaxed">{body}</p>
              </div>
            ))}
            <div className="bg-[#0F172A] rounded-3xl p-6 flex flex-col justify-between">
              <Lock size={20} className="text-[#8DB3FF] mb-4" />
              <div>
                <p className="font-black text-white text-base mb-2">Your records stay yours</p>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Export members and giving records whenever you want. Nothing is locked in.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- PRICING --- */}
      <section className="px-6 lg:px-10 py-20 max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-[#185FA5] text-xs font-black uppercase tracking-[0.25em] mb-3">Pricing</p>
          <h2 className="text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight mb-3">
            One price, based on church size
          </h2>
          <p className="text-[#64748B] text-sm max-w-md mx-auto">
            Start with 30 days free. Pay monthly, or yearly and get two months free.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 max-w-3xl mx-auto">
          {/* Up to 300 */}
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-7 flex flex-col">
            <p className="text-xs font-black text-[#94A3B8] uppercase tracking-widest mb-2">Growing church</p>
            <p className="font-black text-[#0F172A] text-xl mb-1">Up to 300 members</p>
            <p className="text-3xl font-black text-[#0F172A] mb-6">
              &#8358;15,000<span className="text-sm text-[#94A3B8] font-bold">/month</span>
            </p>
            <ul className="space-y-3 mb-8 flex-1">
              {[
                'Up to 300 member records',
                'Unlimited offering entries',
                'Attendance register and visitor counts',
                'Events and registration links',
                'Automated reminders and message log',
                'Giving and expense reports',
                'CSV export at any time',
              ].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-[#475569]">
                  <Check size={16} className="text-[#185FA5] flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button onClick={onGetStarted} className="w-full bg-[#F1F5F9] text-[#0F172A] py-3.5 rounded-2xl font-black text-sm active:scale-95 transition-all">
              Start free trial
            </button>
          </div>

          {/* Up to 800 */}
          <div className="bg-[#0F172A] rounded-3xl p-7 flex flex-col relative overflow-hidden">
            <div className="absolute top-5 right-5 bg-[#185FA5] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
              Most churches
            </div>
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Established church</p>
            <p className="font-black text-white text-xl mb-1">Up to 800 members</p>
            <p className="text-3xl font-black text-white mb-6">
              &#8358;30,000<span className="text-sm text-slate-400 font-bold">/month</span>
            </p>
            <ul className="space-y-3 mb-8 flex-1">
              {[
                'Everything in the smaller plan',
                'Up to 800 member records',
                'Larger monthly message allowance',
                'Attendance trends across services',
                'Priority support on WhatsApp',
                'Annual billing: two months free',
              ].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <Check size={16} className="text-[#185FA5] flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button onClick={onGetStarted} className="w-full bg-[#185FA5] text-white py-3.5 rounded-2xl font-black text-sm active:scale-95 transition-all">
              Start free trial
            </button>
            <p className="text-center text-slate-500 text-[11px] font-medium mt-3">
              30 days free &middot; no card required
            </p>
          </div>
        </div>
      </section>

      {/* --- FAQ --- */}
      <section className="px-6 lg:px-10 py-20 bg-[#F8FAFF]">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#185FA5] text-xs font-black uppercase tracking-[0.25em] mb-3">FAQ</p>
            <h2 className="text-3xl font-black text-[#0F172A] tracking-tight">Questions, answered</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <div key={item.q} className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left"
                >
                  <span className="font-bold text-[#0F172A] text-sm pr-4">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`text-[#94A3B8] flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`}
                  />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-4">
                    <p className="text-[#64748B] text-sm leading-relaxed">{item.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- FINAL CTA --- */}
      <section className="px-6 lg:px-10 py-20 max-w-6xl mx-auto text-center">
        <div className="bg-[#0F172A] rounded-3xl px-8 py-14 lg:py-16">
          <HeartHandshake size={28} className="text-[#185FA5] mx-auto mb-5" />
          <h2 className="text-3xl lg:text-4xl font-black text-white tracking-tight mb-4 max-w-lg mx-auto">
            Spend less time on admin. More time on people.
          </h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto mb-8">
            Set up your church today and bring your members, offerings and events into one place.
          </p>
          <button
            onClick={onGetStarted}
            className="bg-[#185FA5] text-white px-8 py-4 rounded-2xl font-black text-sm shadow-lg shadow-blue-900/30 active:scale-95 transition-all"
          >
            Start 30-day free trial
          </button>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="px-6 lg:px-10 py-8 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#F1F5F9]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-[#185FA5] rounded-lg flex items-center justify-center text-white font-black text-[11px]">
            FL
          </div>
          <span className="font-bold text-[#0F172A] text-sm">FloworaX &middot; for churches</span>
        </div>
        <div className="flex items-center gap-5 text-xs font-bold text-[#64748B]">
          <a href="/terms" className="hover:text-[#185FA5]">Terms</a>
          <a href="/privacy" className="hover:text-[#185FA5]">Privacy</a>
          <a href="/cookies" className="hover:text-[#185FA5]">Cookies</a>
          <a href="/contact" className="hover:text-[#185FA5]">Contact</a>
        </div>
        <p className="text-[#94A3B8] text-xs font-medium">
          &copy; {new Date().getFullYear()} FloworaX. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Welcome;
