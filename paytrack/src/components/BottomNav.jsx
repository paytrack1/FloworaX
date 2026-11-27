import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getEnabledModules } from '../store/modules';
import { getTerminology } from '../utils/terminology';
import { splitNavItems } from '../constants/navItems';

// Mobile navigation shows the four most-used church jobs plus a "More" sheet
// for everything else. This keeps the bar readable on a small phone instead
// of scrolling sideways through every module.
const BottomNav = () => {
  const { activeTab, setActiveTab, user } = useStore();
  const enabledModules = getEnabledModules(user);
  const terms = getTerminology();
  const { core } = splitNavItems(enabledModules);

  const coreIds = core.map((item) => item.id);
  const items = [
    ...core,
    { id: 'more', label: 'More', icon: MoreHorizontal },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-[#E2E8F0] z-40">
      <div className="flex items-center justify-around gap-1 px-2 py-2 pb-5">
        {items.map(({ id, label, labelKey, icon: Icon }) => {
          const isActive = id === 'more'
            ? !coreIds.includes(activeTab) && activeTab !== 'home'
            : activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex flex-1 flex-col items-center gap-1 px-1 py-1"
            >
              <div className={`p-1.5 rounded-xl transition-all ${isActive ? "bg-[#EEF4FF]" : "bg-transparent"}`}>
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={isActive ? "text-[#185FA5]" : "text-slate-400"}
                />
              </div>
              <span className={`text-[10px] font-bold ${isActive ? "text-[#185FA5]" : "text-slate-400"}`}>
                {labelKey ? terms[labelKey] : label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
