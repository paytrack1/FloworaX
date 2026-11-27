const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://flowora-backend-only.onrender.com';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

// Actual member records (the Customer collection). For church accounts this
// is the correct source for the Members page — the legacy booking-derived
// view below is kept only because other parts of the app still call it.
export const fetchMembers = async (token) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/customers/members`, {
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to load members');
  return data.members || [];
};

export const createMember = async (token, member) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/customers/members`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(member),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to add member');
  return data.customer;
};

// Legacy: booking-derived customer list. Kept for any remaining callers.
export const fetchCustomers = async (token) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/customers`, {
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to fetch customers');
  return data.customers || [];
};
