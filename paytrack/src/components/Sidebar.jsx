import React from 'react';
import { LogOut, Plus, Zap } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getEnabledModules } from '../store/modules';
import { getTerminology } from '../utils/terminology';
import { NAV_ITEM_PRIORITY } from '../constants/navItems';
import { can, ROLE_LABELS } from '../utils/permissions';

const Sidebar = () => {
  const { activeTab, setActiveTab, setSaleModal, logout, user } = useStore();
  const enabledModules = getEnabledModules(user);
  const terms = getTerminology();
  const visibleTabs = NAV_ITEM_PRIORITY.filter(({ id }) => enabledModules.includes(id));

  return (
    <aside className="hidden lg:flex fixed top-0 left-0 bottom-0 w-64 bg-[#0F172A] flex-col z-50">
      <div className="px-6 py-8">
        <div className="flex items-center gap-3">
          <div className="bg-[#2F5FB3] p-2 rounded-xl">
            <Zap size={20} className="text-white" />
          </div>
          <div>
            <p className="text-white font-black text-lg leading-none tracking-tight">FloworaX</p>
            <p className="text-[#8DB3FF] font-bold text-[10px] uppercase tracking-[0.18em] leading-none mt-1">For churches</p>
          </div>
        </div>
      </div>
      {can(user, 'sales:write') && (
        <div className="px-4 mb-6">
          <button onClick={() => setSaleModal(true)} className="w-full bg-[#2F5FB3] hover:bg-[#3668c7] text-white py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-900/30">
            <Plus size={18} strokeWidth={3} />
            {terms.transactionAction}
          </button>
        </div>
      )}
      <div className="px-4 mb-4">
        <p className="text-slate-600 text-[10px] font-black uppercase tracking-widest">Church</p>
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {visibleTabs.map(({ id, label, labelKey, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button key={id} onClick={() => setActiveTab(id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left ${isActive ? "bg-[#2F5FB3] text-white" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}>
              <Icon size={18} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className="font-bold text-sm">{labelKey ? terms[labelKey] : label}</span>
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60" />}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-white/5 space-y-2">
        {user?.role === 'admin' && (
          <button
            onClick={() => { setActiveTab('home'); window.history.pushState({}, '', '/admin'); window.location.reload(); }}
            className="w-full rounded-xl border border-[#2F5FB3] px-3 py-2 text-left text-sm font-bold text-[#8DB3FF]"
          >
            Platform admin
          </button>
        )}
        <div className="flex items-center gap-3 px-2 py-3">
          <div className="w-9 h-9 rounded-xl bg-[#2F5FB3] flex items-center justify-center flex-shrink-0">
            <span className="text-white font-black text-sm">{user?.businessName?.charAt(0).toUpperCase() || "C"}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white font-bold text-sm truncate leading-none mb-0.5">
              {user?.isStaff ? (user.name || user.email) : (user?.businessName || 'My Church')}
            </p>
            <p className="text-slate-500 text-[10px] font-bold truncate">
              {user?.isStaff ? (ROLE_LABELS[user.role] || 'Team') : (user?.email || '')}
            </p>
          </div>
          <button onClick={logout} className="p-1.5 text-slate-500 hover:text-red-400 transition-colors flex-shrink-0" aria-label="Sign out">
            <LogOut size={16} />
          </button>
       </div>
      </div>
    </aside>
  );
};

export default Sidebar;
