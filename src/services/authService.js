import api from './api';

// --- Auth ---
export const register = async (userData) => {
  const response = await api.post('/register', userData);
  return response.data;
};

export const login = async (credentials) => {
  const response = await api.post('/login', credentials);
  return response.data;
};

// --- Users ---

export const listUsers = () => api.get('/list-users');
export const deleteUserApi = (userId) => api.post(`/delete-user/${userId}`);
export const createUserApi = (userData) => api.post('/users', userData);
export const updateUser = (id, userData) => api.put(`/users/${id}`, userData);
export const updateUserPost = (id, userData) => api.post(`/update-user/${id}`, userData);
export const restoreUserApi = (userId) => api.post(`/restore-user/${userId}`);
export const deleteUser = (id) => api.delete(`/users/${id}`);

// --- Attendance ---
export const getAttendanceReport = async () => {
  const response = await api.get('/attendances');
  return response.data;
};

export const checkIn = async () => {
  const response = await api.post('/attendance/check-in');
  return response.data;
};

export const checkOut = async () => {
  const response = await api.post('/attendance/check-out');
  return response.data;
};

// --- Leave Management ---
export const submitLeaveRequest = async (leaveData) => {
  const response = await api.post('/leave/request', leaveData);
  return response.data;
};

export const getMyLeaves = async () => {
  const response = await api.get('/leave/my');
  return response.data;
};

export const getPendingLeaves = async () => {
  const response = await api.get('/leave/pending');
  return response.data;
};

export const listAllLeaves = async () => {
  const response = await api.get('/list-leaves');
  return response.data;
};

export const updateLeaveStatus = async (id, status) => {
  const response = await api.put(`/leave/status/${id}`, { status });
  return response.data;
};

export const deleteLeaveRequest = async (id) => {
  const response = await api.post(`/delete-leave-request/${id}`);
  return response.data;
};

// --- Announcements ---
export const getAnnouncements = async () => {
  const response = await api.get('/announcements');
  return response.data;
};

export const createAnnouncement = async (announcementData) => {
  const response = await api.post('/announcements', announcementData);
  return response.data;
};
export const fetchPayrolls = () => api.get('/payroll/list');
export const createPayroll = (payrollData) => api.post('/payroll', payrollData);
export const fetchPayrollByUser = (userId) => api.get(`/payroll/${userId}`);
export const generatePayslip = (payrollId) => api.post(`/payslips/generate/${payrollId}`);
export const downloadPayslip = (payslipId) => api.get(`/payslips/download/${payslipId}`, {
  responseType: 'blob'
});