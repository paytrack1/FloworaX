import { apiFetch } from '../utils/apiFetch';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { trackEvent } from '../utils/analytics';
import { can } from '../utils/permissions';
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://flowora-backend-only.onrender.com';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`,
});

export const useStore = create(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      pendingEmail: null,
      authError: null,
      referral: null,
      referralError: null,
      activeTab: 'home',
      isSaleModalOpen: false,
      sales: [],
      transactions: [],

      register: async (email, businessName, password, ref = null) => {
        set({ authError: null, isAuthenticated: false, user: null, token: null, pendingEmail: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, businessName, password, ...(ref ? { ref } : {}) }),
          });
          const data = await res.json();
          if (!res.ok) { set({ authError: data.error || 'Registration failed' }); throw new Error(data.error); }

          const shouldVerifyEmail = data.requiresVerification === true || data.user?.emailVerified === false;
          if (shouldVerifyEmail) {
            set({
              isAuthenticated: true,
              user: data.user,
              token: data.token,
              pendingEmail: data.email || data.user?.email || email,
              authError: null,
            });
            trackEvent('sign_up', { method: 'email' });
            return data;
          }

          set({ isAuthenticated: true, user: data.user, token: data.token, authError: null });
          trackEvent('sign_up', { method: 'email' });
          await get().init();
          return data;
        } catch (err) { set({ authError: err.message }); throw err; }
      },

      login: async (email, password) => {
        set({ authError: null, isAuthenticated: false, user: null, token: null, pendingEmail: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (!res.ok) { set({ authError: data.error || 'Login failed' }); throw new Error(data.error); }
          set({ isAuthenticated: true, user: data.user, token: data.token, authError: null, pendingEmail: null });
          await get().init();
          return data;
        } catch (err) { set({ authError: err.message }); throw err; }
      },

      // Pastor / staff sign-in. Staff accounts belong to a church but have
      // their own password and a permission set; they never receive the
      // owner's billing or profile.
      staffLogin: async (email, password) => {
        set({ authError: null, isAuthenticated: false, user: null, token: null, pendingEmail: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/staff/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (!res.ok) {
            set({ authError: data.error || 'Login failed' });
            throw new Error(data.error || 'Login failed');
          }
          set({ isAuthenticated: true, user: data.user, token: data.token, authError: null, pendingEmail: null });
          await get().init();
          return data;
        } catch (err) {
          set({ authError: err.message });
          throw err;
        }
      },

      verifyEmail: async (otp) => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        const res = await apiFetch(`${BACKEND_URL}/api/auth/verify-email`, {
          method: 'POST',
          headers: authHeaders(token),
          body: JSON.stringify({ otp }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Verification failed');
        // Backend does not issue a new token here; keep the existing one.
        set({ isAuthenticated: true, user: data.user, pendingEmail: null, authError: null });
        await get().init();
        return data;
      },
      forgotPassword: async (email) => {
        set({ authError: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) { set({ authError: data.error || 'Failed to send reset link' }); throw new Error(data.error); }
          return data;
        } catch (err) { set({ authError: err.message }); throw err; }
      },

      resetPassword: async (token, newPassword) => {
        set({ authError: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token, newPassword }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) { set({ authError: data.error || 'Failed to reset password' }); throw new Error(data.error); }
          return data;
        } catch (err) { set({ authError: err.message }); throw err; }
      },

      resendOtp: async () => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        const res = await apiFetch(`${BACKEND_URL}/api/auth/resend-otp`, {
          method: 'POST',
          headers: authHeaders(token),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to resend code');
        return data;
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, token: null, sales: [], transactions: [], activeTab: 'home', isSaleModalOpen: false, authError: null, referral: null });
      },

      fetchReferrals: async () => {
        const { token } = get();
        if (!token) return;
        set({ referralError: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/referrals`, {
            headers: authHeaders(token),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            set({ referral: data, referralError: null });
          } else {
            set({ referralError: data.error || 'Failed to load referral data' });
          }
        } catch (err) {
          console.error('Failed to load referrals:', err);
          set({ referralError: err.message });
        }
      },

      requestWithdrawal: async () => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        const res = await apiFetch(`${BACKEND_URL}/api/referrals/withdraw`, {
          method: 'POST',
          headers: authHeaders(token),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to request withdrawal');
        await get().fetchReferrals();
        return data;
      },

      setProfileImage: (imageUrl) => {
        set((state) => ({ user: { ...state.user, profileImage: imageUrl } }));
      },

      clearAuthError: () => set({ authError: null }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setSaleModal: (open) => set({ isSaleModalOpen: open }),
      dashboard: null,
      adminData: null,
      adminError: null,
      dashboardError: null,
      plans: [],
      planError: null,
      notifications: [],
      unreadCount: 0,

      fetchUser: async () => {
        const { token } = get();
        if (!token) return null;

        const res = await apiFetch(`${BACKEND_URL}/api/auth/me`, {
          headers: authHeaders(token),
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok && res.status === 401) { get().logout(); return null; } if (res.ok && data.user) {
          set({ user: data.user });
          return data.user;
        }

        return null;
      },
      resetBusinessSetup: async () => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        const res = await apiFetch(`${BACKEND_URL}/api/auth/profile`, {
          method: 'PATCH',
          headers: authHeaders(token),
          body: JSON.stringify({ businessType: '' }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to reset business setup');
        set({ user: data.user });
        return data;
      },

      setBusinessType: async (businessType) => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');

        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/profile`, {
            method: 'PATCH',
            headers: authHeaders(token),
            body: JSON.stringify({ businessType }),
          });

          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const errorMessage = data.error || `Failed to save business type (status ${res.status})`;
            throw new Error(errorMessage);
          }

          set({ user: data.user });
          return data;
        } catch (err) {
          if (err instanceof TypeError && err.message === 'Failed to fetch') {
            throw new Error('Unable to reach the backend. Check your internet connection or start the backend server.');
          }
          throw err;
        }
      },

      updateBusinessProfile: async (profile) => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');

        try {
          const res = await apiFetch(`${BACKEND_URL}/api/auth/profile`, {
            method: 'PATCH',
            headers: authHeaders(token),
            body: JSON.stringify(profile),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const errorMessage = data.error || `Failed to save profile (status ${res.status})`;
            throw new Error(errorMessage);
          }
          set({ user: data.user });
          return data;
        } catch (err) {
          if (err instanceof TypeError && err.message === 'Failed to fetch') {
            throw new Error('Unable to reach the backend. Check your internet connection or start the backend server.');
          }
          throw err;
        }
      },

      fetchSales: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/sales`, {
            headers: authHeaders(token),
          });
          const data = await res.json();
          if (res.ok) {
            set({ sales: data.sales || [], transactions: data.sales || [] });
          }
        } catch (err) {
          console.error('Failed to load sales:', err);
        }
      },

      clearSales: async () => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        const res = await apiFetch(`${BACKEND_URL}/api/sales`, {
          method: 'DELETE',
          headers: authHeaders(token),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || 'Failed to clear sales');
        set({ sales: [], transactions: [] });
        await get().fetchDashboard();
        return data;
      },

      

      fetchAdminDashboard: async () => {
        const { token } = get();
        if (!token) return;
        set({ adminError: null });
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/admin/dashboard`, {
            headers: authHeaders(token),
          });
          const data = await res.json();
          if (res.ok) {
            set({ adminData: data, adminError: null });
          } else {
            set({ adminError: data.error || 'Failed to fetch Admin stats.' });
          }
        } catch (err) {
          console.error('Admin API error:', err);
          set({ adminError: err.message });
        }
      },
      fetchDashboard: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/dashboard`, {
            headers: authHeaders(token),
          });
          const data = await res.json();
          if (res.ok) {
            set({ dashboard: data.dashboard, dashboardError: null });
          } else {
            set({ dashboardError: data.error || 'Unable to load dashboard' });
          }
        } catch (err) {
          console.error('Failed to load dashboard:', err);
          set({ dashboardError: err.message || 'Dashboard fetch failed' });
        }
      },

      fetchPlans: async () => {
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/plans`);
          const data = await res.json();
          if (res.ok) {
            set({ plans: data.plans || [], planError: null });
          } else {
            set({ planError: data.error || 'Unable to load plans' });
          }
        } catch (err) {
          console.error('Failed to load plans:', err);
          set({ planError: err.message || 'Plan fetch failed' });
        }
      },

      upgradePlan: async (planId, billing = 'monthly') => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/subscription/upgrade`, {
            method: 'POST',
            headers: authHeaders(token),
            body: JSON.stringify({ planId, billing }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Failed to upgrade plan');
          }
          set({ user: data.user, dashboard: { ...get().dashboard, subscription: data.subscription }, planError: null });
          trackEvent('subscription_upgrade', { plan_id: planId });
          return data;
        } catch (err) {
          console.error('Failed to upgrade plan:', err);
          set({ planError: err.message || 'Upgrade failed' });
          throw err;
        }
      },

      init: async () => {
        const user = await get().fetchUser();
        // A pastor has no access to offerings, so there is nothing to fetch.
        if (!user || can(user, 'sales:read')) await get().fetchSales();
        await get().fetchDashboard();
        await get().fetchNotifications();
      },

      fetchNotifications: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/notifications`, {
            headers: authHeaders(token),
          });
          const data = await res.json();
          if (res.ok) {
            set({ notifications: data.notifications || [], unreadCount: data.unreadCount || 0 });
          }
        } catch (err) {
          console.error('Failed to load notifications:', err);
        }
      },

      markNotificationRead: async (id) => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/notifications/${id}/read`, {
            method: 'PATCH',
            headers: authHeaders(token),
          });
          if (res.ok) {
            set((state) => ({
              notifications: state.notifications.map((n) => (n._id === id ? { ...n, read: true } : n)),
              unreadCount: Math.max(0, state.unreadCount - 1),
            }));
          }
        } catch (err) {
          console.error('Failed to mark notification read:', err);
        }
      },

      markAllNotificationsRead: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/notifications/read-all`, {
            method: 'PATCH',
            headers: authHeaders(token),
          });
          if (res.ok) {
            set((state) => ({
              notifications: state.notifications.map((n) => ({ ...n, read: true })),
              unreadCount: 0,
            }));
          }
        } catch (err) {
          console.error('Failed to mark all notifications read:', err);
        }
      },

      addSale: async (saleData) => {
        const { token } = get();
        if (!token) throw new Error('Authentication required');
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/sales`, {
            method: 'POST',
            headers: authHeaders(token),
            body: JSON.stringify(saleData),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Failed to create sale');
          set((state) => ({ sales: [data.sale, ...state.sales], transactions: [data.sale, ...state.transactions] }));
          return data.sale;
        } catch (err) {
          console.error('Failed to save sale:', err);
          throw err;
        }
      },

      syncSale: async (sale) => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch(`${BACKEND_URL}/api/sales/sync`, {
            method: 'POST',
            headers: authHeaders(token),
            body: JSON.stringify({ sales: [sale] }),
          });
          if (res.ok) {
            await get().fetchSales();
          }
        } catch (err) {
          console.warn('Sync failed:', err.message);
        }
      },

      setVerificationStatus: async (id, verified, provider) => {
        set((state) => ({
          sales: state.sales.map((s) => s.id === id ? { ...s, synced: 1, verified, provider } : s),
          transactions: state.transactions.map((s) => s.id === id ? { ...s, synced: 1, verified, provider } : s),
        }));
      },
    }),
    {
      name: 'flowora-auth',
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated, user: state.user, token: state.token, pendingEmail: state.pendingEmail }),
    }
  )
);
