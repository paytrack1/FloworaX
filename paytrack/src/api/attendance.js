const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://flowora-backend-only.onrender.com';

const authHeaders = (token) => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${token}`,
});

const readJson = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
};

export const fetchAttendance = async (token, limit = 30) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/attendance?limit=${limit}`, {
    headers: authHeaders(token),
  });
  const data = await readJson(res);
  return data.sessions || [];
};

export const fetchAttendanceSummary = async (token) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/attendance/summary`, {
    headers: authHeaders(token),
  });
  const data = await readJson(res);
  return data.summary || null;
};

export const fetchAttendanceSession = async (token, id) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/attendance/${id}`, {
    headers: authHeaders(token),
  });
  const data = await readJson(res);
  return data.session;
};

export const saveAttendance = async (token, session) => {
  const isUpdate = Boolean(session.id);
  const url = isUpdate
    ? `${BACKEND_URL}/api/attendance/${session.id}`
    : `${BACKEND_URL}/api/attendance`;
  const res = await fetch(url, {
    method: isUpdate ? 'PUT' : 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({
      date: session.date,
      serviceType: session.serviceType,
      memberIds: session.memberIds,
      visitors: session.visitors,
      notes: session.notes,
    }),
  });
  const data = await readJson(res);
  return data.session;
};

export const deleteAttendance = async (token, id) => {
  if (!token) throw new Error('Authentication required');
  const res = await fetch(`${BACKEND_URL}/api/attendance/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return readJson(res);
};
