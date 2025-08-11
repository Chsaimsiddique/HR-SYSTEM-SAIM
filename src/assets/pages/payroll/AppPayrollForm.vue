<template>
  <Layout>
    <div class="modal-backdrop" @click.self="closeForm">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ mode === 'add' ? 'Create New Payroll' : 'Edit Payroll' }}</h3>
            <button type="button" class="modal-close" @click="closeForm" :disabled="loading">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          
          <div class="modal-body">
            <!-- Success Message Alert -->
            <div v-if="successMessage" class="alert-success">
              <div class="alert-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              </div>
              <div class="alert-message">{{ successMessage }}</div>
              <button type="button" class="alert-close" @click="dismissSuccess">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <form @submit.prevent="submitForm">
              <!-- Employee Selection -->
              <div class="form-group" :class="{ 'has-error': formErrors.employee }">
                <label>Employee <span class="required">*</span></label>
                <select 
                  v-model="localData.employee.id" 
                  :class="{ 'is-invalid': formErrors.employee }"
                  :disabled="loading || mode === 'edit'"
                  @change="updateSelectedEmployee"
                >
                  <option value="">Select Employee</option>
                  <option 
                    v-for="employee in employees" 
                    :key="employee.id" 
                    :value="employee.id"
                  >
                    {{ employee.name }} ({{ employee.department }})
                  </option>
                </select>
                <div v-if="formErrors.employee" class="error-message">
                  {{ formErrors.employee }}
                </div>
                <div v-if="employeeLoadError" class="form-hint error">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  {{ employeeLoadError }}
                </div>
                <div v-if="loadingEmployees" class="form-hint">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"></path>
                  </svg>
                  Loading employees...
                </div>
              </div>

              <div class="form-row">
                <div class="form-group" :class="{ 'has-error': formErrors.basic }">
                  <label>Basic Pay <span class="required">*</span></label>
                  <div class="input-with-icon">
                    <span class="input-icon">$</span>
                    <input
                      v-model.number="localData.basic"
                      type="number"
                      min="0"
                      step="0.01"
                      :class="{ 'is-invalid': formErrors.basic }"
                      :disabled="loading"
                      @input="calculateNetPay"
                    >
                  </div>
                  <div v-if="formErrors.basic" class="error-message">
                    {{ formErrors.basic }}
                  </div>
                </div>

                <div class="form-group">
                  <label>Bonus</label>
                  <div class="input-with-icon">
                    <span class="input-icon">$</span>
                    <input
                      v-model.number="localData.bonus"
                      type="number"
                      min="0"
                      step="0.01"
                      :disabled="loading"
                      @input="calculateNetPay"
                    >
                  </div>
                </div>
              </div>

              <div class="form-group" :class="{ 'has-error': formErrors.paymentDate }">
                <label>Payment Date <span class="required">*</span></label>
                <input
                  v-model="localData.paymentDate"
                  type="date"
                  :max="today"
                  :class="{ 'is-invalid': formErrors.paymentDate }"
                  :disabled="loading"
                >
                <div v-if="formErrors.paymentDate" class="error-message">
                  {{ formErrors.paymentDate }}
                </div>
              </div>

              <div class="summary-card">
                <div class="summary-header">
                  <h4>Salary Summary</h4>
                </div>
                <div class="summary-body">
                  <div class="summary-item">
                    <span>Basic Pay:</span>
                    <strong>${{ localData.basic.toLocaleString() }}</strong>
                  </div>
                  
                  <div class="summary-item highlight">
                    <span>Bonus:</span>
                    <strong>+${{ localData.bonus.toLocaleString() }}</strong>
                  </div>
                  
                  <div class="summary-divider"></div>
                  
                  <div class="summary-item total">
                    <span>Net Salary:</span>
                    <strong>${{ localData.netPay.toLocaleString() }}</strong>
                  </div>
                </div>
              </div>

              <div class="form-actions">
                <button 
                  type="button" 
                  class="btn-secondary"
                  @click="closeForm"
                  :disabled="loading"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  class="btn-primary"
                  :disabled="loading || !localData.employee.id"
                >
                  <span v-if="loading" class="spinner"></span>
                  {{ mode === 'add' ? 'Create Payroll' : 'Update Payroll' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue'; 

export default {
  name: "AppPayrollForm",
  components: { 
    Layout 
  },
  props: {
    payroll: {
      type: Object,
      default: () => ({
        employee: { id: "", name: "", department: "" },
        basic: 0,
        bonus: 0,
        netPay: 0,
        paymentDate: ""
      })
    },
    mode: {
      type: String,
      default: "add",
      validator: value => ["add", "edit"].includes(value)
    }
  },
  data() {
    const today = new Date().toISOString().split('T')[0];
    return {
      today,
      loading: false,
      loadingEmployees: false,
      formErrors: {},
      localData: {
        employee: { ...this.payroll.employee },
        basic: this.payroll.basic || 0,
        bonus: this.payroll.bonus || 0,
        netPay: this.payroll.netPay || 0,
        paymentDate: this.payroll.paymentDate || today
      }
    };
  },
  computed: {
    employees() {
      return this.$store.getters['payroll/employees'] || [];
    },
    employeeLoadError() {
      return this.$store.getters['payroll/employeeLoadError'];
    },
    successMessage() {
      return this.$store.getters['payroll/success'];
    },
    selectedEmployee() {
      return this.employees.find(e => e.id === this.localData.employee.id) || {};
    }
  },
  methods: {
    async loadEmployees() {
      this.loadingEmployees = true;
      try {
        await this.$store.dispatch('payroll/fetchEmployees');
      } catch (error) {
        console.error("Failed to load employees:", error);
      } finally {
        this.loadingEmployees = false;
      }
    },
    
    updateSelectedEmployee() {
      if (this.localData.employee.id && this.selectedEmployee) {
        this.localData.employee.name = this.selectedEmployee.name;
        this.localData.employee.department = this.selectedEmployee.department;
      }
    },
    
    calculateNetPay() {
      this.localData.netPay = (parseFloat(this.localData.basic) || 0) + 
                           (parseFloat(this.localData.bonus) || 0);
    },
    
    validateForm() {
      this.formErrors = {};
      let isValid = true;

      if (!this.localData.employee.id) {
        this.formErrors.employee = "Please select an employee";
        isValid = false;
      }

      if (this.localData.basic <= 0 || isNaN(this.localData.basic)) {
        this.formErrors.basic = "Basic pay must be greater than 0";
        isValid = false;
      }

      const paymentDate = new Date(this.localData.paymentDate);
      if (isNaN(paymentDate.getTime())) {
        this.formErrors.paymentDate = "Invalid date";
        isValid = false;
      } else if (paymentDate > new Date()) {
        this.formErrors.paymentDate = "Payment date cannot be in the future";
        isValid = false;
      }

      return isValid;
    },
    
    async submitForm() {
      if (!this.validateForm()) return;

      this.loading = true;
      
      try {
        const payrollData = {
          ...this.localData,
          employee: {
            id: this.localData.employee.id,
            name: this.selectedEmployee.name,
            department: this.selectedEmployee.department
          },
          netPay: this.localData.netPay
        };

        if (this.mode === 'add') {
          await this.$store.dispatch('payroll/createPayroll', payrollData);
        } else {
          await this.$store.dispatch('payroll/updatePayroll', payrollData);
        }
      } catch (error) {
        console.error("Form submission error:", error);
      } finally {
        this.loading = false;
      }
    },
    
    dismissSuccess() {
      this.$store.commit('payroll/RESET_SUCCESS');
    },
    
    closeForm() {
      this.$store.commit('payroll/RESET_SUCCESS');
      this.$emit('close');
    }
  },
  created() {
    this.loadEmployees();
    this.calculateNetPay();
  }
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-dialog {
  width: 100%;
  max-width: 600px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: modalFadeIn 0.3s ease-out;
}

@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-content {
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 1.5rem;
  background: linear-gradient(90deg, #7b2cbf, #9d4edd);
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.modal-header h3 {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 600;
}

.modal-close {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.modal-close:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.modal-close svg {
  width: 20px;
  height: 20px;
}

.modal-body {
  padding: 1.5rem;
  max-height: 80vh;
  overflow-y: auto;
}

.alert-success {
  display: flex;
  align-items: center;
  padding: 1rem;
  background-color: #f0fdf4;
  border-left: 4px solid #10b981;
  border-radius: 8px;
  margin-bottom: 1.5rem;
  color: #065f46;
}

.alert-icon {
  margin-right: 0.75rem;
  display: flex;
}

.alert-icon svg {
  stroke: #10b981;
}

.alert-message {
  flex: 1;
  font-weight: 500;
}

.alert-close {
  background: none;
  border: none;
  margin-left: 0.75rem;
  cursor: pointer;
  color: #065f46;
  opacity: 0.7;
  transition: opacity 0.2s;
}

.alert-close:hover {
  opacity: 1;
}

.alert-close svg {
  width: 16px;
  height: 16px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  font-weight: 600;
  color: #4a148c;
  font-size: 0.95rem;
}

.required {
  color: #ef4444;
}

select,
input[type="number"],
input[type="date"] {
  padding: 0.75rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
  background-color: white;
}

select:focus,
input[type="number"]:focus,
input[type="date"]:focus {
  outline: none;
  border-color: #9d4edd;
  box-shadow: 0 0 0 3px rgba(157, 78, 221, 0.1);
}

.is-invalid {
  border-color: #ef4444 !important;
}

.is-invalid:focus {
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
}

.error-message {
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 0.25rem;
}

.form-hint {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  margin-top: 0.25rem;
  color: #64748b;
}

.form-hint.error {
  color: #ef4444;
}

.form-hint svg {
  stroke: currentColor;
}

.input-with-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1rem;
  font-weight: 600;
  color: #4a148c;
  pointer-events: none;
}

.input-with-icon input {
  padding-left: 2.5rem;
  width: 100%;
}

.summary-card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.summary-header {
  padding: 1rem 1.5rem;
  background-color: #f8f5ff;
  border-bottom: 1px solid #e2e8f0;
}

.summary-header h4 {
  margin: 0;
  color: #4a148c;
  font-size: 1.1rem;
  font-weight: 600;
}

.summary-body {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  font-size: 1rem;
}

.summary-item span {
  color: #64748b;
}

.summary-item strong {
  color: #1e293b;
}

.summary-item.highlight strong {
  color: #10b981;
}

.summary-item.total {
  font-weight: 600;
}

.summary-item.total strong {
  font-size: 1.1rem;
  color: #4a148c;
}

.summary-divider {
  height: 1px;
  background-color: #e2e8f0;
  margin: 0.5rem 0;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-primary,
.btn-secondary {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background-color: #7b2cbf;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #6b21a8;
  box-shadow: 0 2px 8px rgba(123, 44, 191, 0.3);
}

.btn-secondary {
  background-color: white;
  color: #4a148c;
  border: 1px solid #e2e8f0;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #f8f5ff;
  border-color: #d6bcfa;
}

.btn-primary:disabled,
.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  display: inline-block;
  width: 1rem;
  height: 1rem;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s ease-in-out infinite;
  margin-right: 0.5rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }
  
  .modal-dialog {
    margin: 1rem;
    max-width: calc(100% - 2rem);
  }
  
  .modal-body {
    padding: 1.25rem;
  }
}

@media (max-width: 480px) {
  .modal-header {
    padding: 1.25rem;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .btn-primary,
  .btn-secondary {
    width: 100%;
  }
}
</style>