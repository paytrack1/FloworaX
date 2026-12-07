import React from 'react';
import { useStore } from './store/useStore';
import Login from './pages/Login';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import NewSale from './pages/NewSale';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import SalesHistory from './pages/SalesHistory';
import Expenses from './pages/Expenses';
import Events from './pages/Events';
import Customers from './pages/Customers';
import Attendance from './pages/Attendance';
import Communications from './pages/Communications';
import MoreMenu from './pages/MoreMenu';
import JoinChurch from './pages/JoinChurch';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import { getEnabledModules } from './store/modules';
import { can } from './utils/permissions';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Cookies from './pages/Cookies';
import Contact from './pages/Contact';
import Waitlist from './pages/Waitlist';
import NotFound from './pages/NotFound';
import ChurchSetup from './pages/BusinessTypeOnboarding';
import VerifyEmail from './pages/VerifyEmail';
import ResetPassword from './pages/ResetPassword';
import EventRegistration from './pages/EventRegistration';
import AdminDashboard from './pages/AdminDashboard';
import NotificationBell from './components/NotificationBell';
import { Plus } from 'lucide-react';
import { useEffect } from 'react';

const App = () => {
  const [screen, setScreen] = React.useState('welcome');
  const {
    isAuthenticated,
    activeTab,
    setActiveTab,
    isSaleModalOpen,
    setSaleModal,
    init,
    user,
  } = useStore();

  useEffect(() => {
    if (isAuthenticated) init();
  }, [isAuthenticated, init]);

  // ── Public routes ──
  const path = window.location.pathname;

  // Public member registration: /join/<ownerId>
  if (path.startsWith('/join/')) {
    return <JoinChurch />;
  }

  // Public event registration: /events/<eventId>
  if (path.startsWith('/events/')) {
    return <EventRegistration />;
  }

  if (path === '/terms') return <Terms />;
  if (path === '/privacy') return <Privacy />;
  if (path === '/cookies') return <Cookies />;
  if (path === '/contact') return <Contact />;
  if (path === '/waitlist') return <Waitlist />;

  if (path === '/reset-password') {
    const token = new URLSearchParams(window.location.search).get('token');
    if (token) return <ResetPassword token={token} />;
  }

  // ── Not logged in ──
  if (!isAuthenticated) {
    // Referral signup links: /register?ref=CODE
    if (path === '/register') {
      const ref = new URLSearchParams(window.location.search).get('ref');
      return <Login mode="register" referralCode={ref} />;
    }
    if (screen === 'welcome') {
      return (
        <Welcome
          onGetStarted={() => setScreen('register')}
          onSignIn={() => setScreen('login')}
        />
      );
    }
    return <Login mode={screen} />;
  }

  // ── Email not verified ──
  if (user && !user.emailVerified) {
    return <VerifyEmail />;
  }

  // ── Church profile not set ──
  // Every account is a church account. This runs once, right after signup,
  // and is the only onboarding step in the product.
  if (user && (!user.businessType || user.businessType.toLowerCase() !== 'church')) {
    return <ChurchSetup />;
  }

  if (user?.role === 'admin' && path === '/admin') {
    return <AdminDashboard />;
  }

  // ── Page renderer ──
  const renderContent = () => {
    if (isSaleModalOpen && can(user, 'sales:write')) return <NewSale onBack={() => setSaleModal(false)} />;
    // Route guard: only church modules can be opened. Anything else (including
    // stale tabs from an old session) falls back to Home.
    const enabled = getEnabledModules(user);
    const alwaysVisible = ['home', 'more'];
    if (activeTab !== 'home' && !alwaysVisible.includes(activeTab) && !enabled.includes(activeTab)) {
      return <Home />;
    }
    switch (activeTab) {
      case 'home':           return <Home />;
      case 'sales':          return <SalesHistory />;
      case 'reports':        return <Reports />;
      case 'expenses':       return <Expenses />;
      case 'events':         return <Events />;
      case 'customers':      return <Customers />;
      case 'attendance':     return <Attendance />;
      case 'communications': return <Communications />;
      case 'more':           return <MoreMenu />;
      case 'settings':       return <Settings />;
      default:               return <Home />;
    }
  };

  return (
    <div className="flex min-h-screen min-w-0 overflow-x-hidden bg-[#F0F4FF] font-sans">
      <Sidebar />
      <main className="min-w-0 flex-1 lg:ml-64 min-h-screen relative">

        {/* Desktop header */}
        <div className="hidden lg:flex max-w-5xl mx-auto px-8 pt-12 pb-8 justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                Church workspace
              </p>
            </div>
            <p className="text-2xl font-black text-[#0F172A] tracking-tighter">
              {user?.businessName || 'Dashboard'}
            </p>
          </div>
          <NotificationBell />
        </div>

        {/* Mobile header */}
        <div className="lg:hidden px-5 pt-10 pb-4 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Live</p>
            </div>
            <p className="text-xl font-black text-[#0F172A] tracking-tighter">
              {user?.businessName || 'Dashboard'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <div
              onClick={() => setActiveTab(user?.isStaff ? 'more' : 'settings')}
              className="w-9 h-9 rounded-xl bg-[#185FA5] flex items-center justify-center overflow-hidden cursor-pointer active:scale-95 transition-transform"
            >
              {user?.profileImage ? (
                <img src={user.profileImage} alt="Church logo" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-black text-sm">
                  {user?.businessName?.charAt(0).toUpperCase() || 'C'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div className="px-5 lg:px-8 pb-32 lg:pb-20">
          <div className="max-w-5xl mx-auto">{renderContent()}</div>
        </div>

        {can(user, 'sales:write') && (
          <button
            type="button"
            onClick={() => setSaleModal(true)}
            className="lg:hidden fixed right-5 bottom-24 z-30 inline-flex items-center gap-2 rounded-full bg-[#185FA5] px-4 py-3 text-sm font-black text-white shadow-lg shadow-blue-900/30 active:scale-95 transition-transform"
          >
            <Plus size={18} strokeWidth={3} />
            Record offering
          </button>
        )}

      </main>
      <BottomNav />
    </div>
  );
};

export default App;
