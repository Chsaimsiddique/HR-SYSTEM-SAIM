import api from './api';

// Get all employees
export const getAllEmployees = () => {
  return api.get('/employee');
};

// Create a new employee
export const createEmployee = (employeeData) => {
  return api.post('/employee', employeeData);
};

// Update employee by ID
export const updateEmployee = (id, employeeData) => {
  return api.put(`/employee/${id}`, employeeData);
};

// Delete employee by ID
export const deleteEmployee = (id) => {
  return api.delete(`/employee/${id}`);
};

// Get single employee by ID
export const getEmployeeById = (id) => {
  return api.get(`/employee/${id}`);
};