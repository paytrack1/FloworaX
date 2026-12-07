import React from 'react';
import { ChevronRight, X, LogOut } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getEnabledModules } from '../store/modules';
import { getTerminology } from '../utils/terminology';
import { splitNavItems } from '../constants/navItems';

const MoreMenu = () => {
  const { user, setActiveTab, previousTab, logout } = useStore();
  const enabledModules = getEnabledModules(user);
  const terms = getTerminology(user?.businessType);
  const { more } = splitNavItems(enabledModules);

  return (
    <div className="pb-10">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#0F172A] tracking-tight">More</h1>
          <p className="text-sm text-slate-500 mt-1">Everything else, in one place.</p>
        </div>
        <button
          onClick={() => setActiveTab(previousTab || 'home')}
          aria-label="Cancel and go back"
          className="p-2.5 rounded-full bg-slate-100 text-slate-500 active:scale-95 transition-transform"
        >
          <X size={18} strokeWidth={2.5} />
        </button>
      </div>

      <div className="space-y-2">
        {more.map((item) => {
          const Icon = item.icon;
          const label = item.labelKey ? terms[item.labelKey] : item.label;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="w-full flex items-center justify-between px-4 py-3.5 bg-white rounded-2xl border border-slate-100 active:scale-[0.98] transition-transform"
            >
              <span className="flex items-center gap-3">
                <span className="bg-[#EEF4FF] text-[#185FA5] p-2 rounded-xl">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="font-bold text-[#0F172A] text-sm">{label}</span>
              </span>
              <ChevronRight size={16} className="text-slate-300" />
            </button>
          );
        })}
        {more.length === 0 && (
          <p className="text-sm text-slate-400 px-1">Nothing else to show here.</p>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-4">
        <p className="text-sm font-bold text-[#0F172A]">
          {user?.isStaff ? (user.name || user.email) : (user?.businessName || 'My Church')}
        </p>
        <p className="text-caption text-slate-400 mt-0.5">
          {user?.isStaff ? 'Team account' : (user?.email || '')}
        </p>
        <button
          onClick={logout}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-red-500 transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );
};

export default MoreMenu;
