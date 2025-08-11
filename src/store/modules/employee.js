// src/store/modules/employee.js
import {
  getAllEmployees,
  addNewEmployee,
  updateEmployeeById
} from '@/services/employeeService';

const state = {
  employees: []
};

const mutations = {
  SET_EMPLOYEES(state, employees) {
    state.employees = employees;
  },
  ADD_EMPLOYEE(state, employee) {
    state.employees.push(employee);
  },
  UPDATE_EMPLOYEE(state, updatedEmployee) {
    const index = state.employees.findIndex(e => e.id === updatedEmployee.id);
    if (index !== -1) {
      state.employees.splice(index, 1, updatedEmployee);
    }
  }
};

const actions = {
  async loadEmployees({ commit }) {
    try {
      const res = await getAllEmployees();
      commit('SET_EMPLOYEES', res.data);
    } catch (err) {
      console.error('Failed to load employees:', err);
    }
  },
  async addEmployee({ commit }, employee) {
    try {
      const res = await addNewEmployee(employee);
      commit('ADD_EMPLOYEE', res.data);
    } catch (err) {
      console.error('Failed to add employee:', err);
    }
  },
  async updateEmployee({ commit }, employee) {
    try {
      const res = await updateEmployeeById(employee.id, employee);
      commit('UPDATE_EMPLOYEE', res.data);
    } catch (err) {
      console.error('Failed to update employee:', err);
    }
  }
};

const getters = {
  employees: (state) => state.employees
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
};
