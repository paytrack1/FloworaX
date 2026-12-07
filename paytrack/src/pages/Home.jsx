import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import Dashboard from '../components/Dashboard';
import MinistryDashboard from '../components/MinistryDashboard';
import BulkOffering from './BulkOffering';
import { HandCoins, ListPlus, ClipboardCheck } from 'lucide-react';
import { isMinistryUser } from '../utils/permissions';

const Home = () => {
  const [showBulk, setShowBulk] = useState(false);
  const { setActiveTab, setSaleModal, user } = useStore();

  // Pastors get a ministry home with no offering or expense figures.
  if (isMinistryUser(user)) {
    return (
      <MinistryDashboard
        onTakeAttendance={() => setActiveTab('attendance')}
        onOpenMembers={() => setActiveTab('customers')}
        onOpenEvents={() => setActiveTab('events')}
      />
    );
  }

  if (showBulk) return <BulkOffering onBack={() => setShowBulk(false)} />;

  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2.5">
        <button
          onClick={() => setSaleModal(true)}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-field bg-brand-50 text-brand-600 text-body font-semibold hover:bg-brand-100 active:scale-[0.98] transition-all"
        >
          <HandCoins size={17} />
          Record one offering
        </button>
        <button
          onClick={() => setShowBulk(true)}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-field bg-white text-brand-600 text-body font-semibold border border-brand-100 hover:bg-brand-50 active:scale-[0.98] transition-all"
        >
          <ListPlus size={17} />
          Bulk offering entry
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-field bg-white text-brand-600 text-body font-semibold border border-brand-100 hover:bg-brand-50 active:scale-[0.98] transition-all"
        >
          <ClipboardCheck size={17} />
          Take attendance
        </button>
      </div>

      <Dashboard
        onNewSale={() => setSaleModal(true)}
        onNewExpense={() => setActiveTab('expenses')}
        onOpenReports={() => setActiveTab('reports')}
      />
    </>
  );
};

export default Home;
