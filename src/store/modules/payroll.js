import api from '@/services/api';

export default {
  namespaced: true,
  state: {
    payrolls: [],
    employees: [],
    currentPayroll: null,
    isLoading: false,
    error: null,
    employeeLoadError: null,
    stats: {
      totalPayrolls: 0,
      totalAmount: 0,
      avgSalary: 0,
      thisMonth: 0
    }
  },
  mutations: {
    SET_PAYROLLS(state, payrolls) {
      state.payrolls = payrolls;
    },
    SET_EMPLOYEES(state, employees) {
      state.employees = employees;
    },
    SET_CURRENT_PAYROLL(state, payroll) {
      state.currentPayroll = payroll;
    },
    SET_LOADING(state, isLoading) {
      state.isLoading = isLoading;
    },
    SET_ERROR(state, error) {
      state.error = error;
    },
    SET_EMPLOYEE_LOAD_ERROR(state, error) {
      state.employeeLoadError = error;
    },
    SET_STATS(state, stats) {
      state.stats = stats;
    },
    ADD_PAYROLL(state, payroll) {
      state.payrolls.unshift(payroll);
    },
    UPDATE_PAYROLL(state, updatedPayroll) {
      const index = state.payrolls.findIndex(p => p.id === updatedPayroll.id);
      if (index !== -1) {
        state.payrolls.splice(index, 1, updatedPayroll);
      }
    },
    RESET_STATE(state) {
      state.payrolls = [];
      state.employees = [];
      state.currentPayroll = null;
      state.error = null;
      state.employeeLoadError = null;
      state.stats = {
        totalPayrolls: 0,
        totalAmount: 0,
        avgSalary: 0,
        thisMonth: 0
      };
    }
  },
  actions: {
    async fetchEmployees({ commit }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_EMPLOYEE_LOAD_ERROR', null);
        
        const response = await api.get('/list-users');
        
        // Handle the paginated API response structure
        if (response.data?.status === true && response.data.data?.data) {
          const employees = response.data.data.data.map(emp => ({
            id: emp.id.toString(),
            name: emp.name || 'Unknown Employee',
            department: emp.role || 'N/A',
            email: emp.email,
            phone: emp.phone,
            is_active: emp.is_active
          }));
          
          commit('SET_EMPLOYEES', employees);
          console.log('Successfully loaded employees:', employees);
        } else {
          throw new Error('Invalid employee data structure');
        }
      } catch (error) {
        console.error('Employee fetch error:', error);
        const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to load employees';
        commit('SET_EMPLOYEE_LOAD_ERROR', errorMessage);
        commit('SET_EMPLOYEES', []);
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async fetchPayrolls({ commit, dispatch, getters }) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        
        // Load employees first
        await dispatch('fetchEmployees');
        
        const response = await api.get('/payroll/list');
        
        if (response.data) {
          const payrollData = Array.isArray(response.data.data) 
            ? response.data.data 
            : Array.isArray(response.data) 
              ? response.data 
              : [];

          const payrolls = payrollData.map(p => {
            const employee = getters.getEmployeeById(p?.['User ID']?.toString()) || {
              id: p?.['User ID']?.toString() || '',
              name: 'Employee ' + (p?.['User ID'] || ''),
              department: 'N/A'
            };
            
            return {
              id: p?.['Payroll ID']?.toString() || '',
              employee,
              basic: parseFloat(p?.['Basic Pay'] || 0),
              bonus: parseFloat(p?.['Bonuses'] || 0),
              netPay: parseFloat(p?.['Net Salary'] || 0),
              paymentDate: p?.['Pay Date'] || '',
              createdAt: p?.['Pay Date'] || new Date().toISOString()
            };
          });

          commit('SET_PAYROLLS', payrolls);
          
          // Calculate statistics
          const totalAmount = payrolls.reduce((sum, p) => sum + (p.netPay || 0), 0);
          const payrollCount = payrolls.length;
          
          commit('SET_STATS', {
            totalPayrolls: payrollCount,
            totalAmount: totalAmount,
            avgSalary: payrollCount > 0 ? totalAmount / payrollCount : 0,
            thisMonth: payrolls
              .filter(p => {
                try {
                  const payDate = new Date(p.paymentDate);
                  const now = new Date();
                  return payDate.getMonth() === now.getMonth() && 
                         payDate.getFullYear() === now.getFullYear();
                } catch {
                  return false;
                }
              })
              .reduce((sum, p) => sum + (p.netPay || 0), 0)
          });
        }
      } catch (error) {
        console.error('Payroll fetch error:', error);
        const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to load payrolls';
        commit('SET_ERROR', errorMessage);
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async createPayroll({ commit, dispatch }, payrollData) {
  try {
    commit('SET_LOADING', true);
    commit('SET_ERROR', null);
    
    const payload = {
      user_id: payrollData.employee.id,  // Changed from 'User ID' to 'user_id'
      basic_pay: payrollData.basic,      // Changed from 'Basic Pay' to 'basic_pay'
      bonuses: payrollData.bonus,        // Kept as 'bonuses'
      net_salary: payrollData.netPay,    // Changed from 'Net Salary' to 'net_salary'
      pay_date: payrollData.paymentDate  // Changed from 'Pay Date' to 'pay_date'
    };

    console.log('Sending payroll data:', payload); // Debug log
    
    const response = await api.post('/payroll', payload);
    
    if (response.data.status === false) {
      throw new Error(response.data.message || 'Validation failed');
    }
    
    await dispatch('fetchPayrolls');
    return response.data;
  } catch (error) {
    console.error('Create payroll error:', error);
    const errorMessage = error.response?.data?.message || 
                       error.message || 
                       'Failed to create payroll';
    
    // Handle validation errors specifically
    if (error.response?.data?.errors) {
      const validationErrors = Object.values(error.response.data.errors).flat();
      commit('SET_ERROR', validationErrors.join(', '));
    } else {
      commit('SET_ERROR', errorMessage);
    }
    
    throw error;
  } finally {
    commit('SET_LOADING', false);
  }
},

    async updatePayroll({ commit, dispatch }, payrollData) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        
        const payload = {
          'User ID': payrollData.employee.id,
          'Basic Pay': payrollData.basic,
          'Bonuses': payrollData.bonus,
          'Net Salary': payrollData.netPay,
          'Pay Date': payrollData.paymentDate
        };

        await api.put(`/payroll/${payrollData.id}`, payload);
        await dispatch('fetchPayrolls');
      } catch (error) {
        console.error('Update payroll error:', error);
        const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to update payroll';
        commit('SET_ERROR', errorMessage);
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    },

    async deletePayroll({ commit, dispatch }, payrollId) {
      try {
        commit('SET_LOADING', true);
        commit('SET_ERROR', null);
        
        await api.delete(`/payroll/${payrollId}`);
        await dispatch('fetchPayrolls');
      } catch (error) {
        console.error('Delete payroll error:', error);
        const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to delete payroll';
        commit('SET_ERROR', errorMessage);
        throw error;
      } finally {
        commit('SET_LOADING', false);
      }
    }
  },
  getters: {
    payrolls: state => state.payrolls || [],
    employees: state => state.employees || [],
    currentPayroll: state => state.currentPayroll || null,
    isLoading: state => state.isLoading || false,
    error: state => state.error || null,
    employeeLoadError: state => state.employeeLoadError || null,
    stats: state => state.stats || {
      totalPayrolls: 0,
      totalAmount: 0,
      avgSalary: 0,
      thisMonth: 0
    },
    getEmployeeById: state => id => {
      return (state.employees || []).find(e => e.id === id?.toString()) || {
        id: id?.toString() || '',
        name: 'Employee ' + (id || ''),
        department: 'N/A'
      };
    }
  }
};