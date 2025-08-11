<template>
  <Layout>
    <template v-slot>
      <div class="payroll-management-container">
        <div class="header-section">
          <h1>Payroll Management</h1>
          <p class="subtitle">
            Manage salaries, generate payslips, and maintain payroll records with ease
          </p>
        </div>

        <div class="dashboard-cards">
          <router-link 
            :to="{ name: 'PayrollList' }" 
            class="dashboard-card"
            v-wave
            v-if="$route.name !== 'PayrollList'"
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 10H3"></path>
                <path d="M21 6H3"></path>
                <path d="M21 14H3"></path>
                <path d="M21 18H3"></path>
              </svg>
            </div>
            <h3>Payroll List</h3>
            <p>View and manage payroll records</p>
          </router-link>

          <router-link 
            :to="{ name: 'PayrollForm', query: { mode: 'add' }}" 
            class="dashboard-card"
            v-wave
            v-if="$route.name !== 'PayrollForm'"
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </div>
            <h3>Add Payroll</h3>
            <p>Create new payroll entries</p>
          </router-link>

          <router-link 
            :to="{ name: 'PayrollDownload', params: { id: selectedPayrollId } }" 
            class="dashboard-card"
            :class="{ 'disabled-card': !selectedPayrollId }"
            v-wave="!!selectedPayrollId"
            v-if="$route.name !== 'PayrollDownload'"
            @click.native="!selectedPayrollId && $event.preventDefault()"
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
            </div>
            <h3>Download Payslip</h3>
            <p>Generate and download payslips</p>
          </router-link>
        </div>

        <div v-if="isLoading || localLoading" class="loading-overlay">
          <div class="spinner"></div>
          <p>Loading payroll data...</p>
        </div>

        <div class="nested-view">
          <router-view 
            @payroll-selected="handlePayrollSelection"
            @refresh-data="fetchInitialData"
          ></router-view>
        </div>
      </div>
    </template>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue';
import { mapActions, mapState } from 'vuex';

export default {
  name: 'PayrollPage',
  components: { Layout },
  data() {
    return {
      selectedPayrollId: null,
      localLoading: false
    };
  },
  computed: {
    ...mapState('payroll', ['isLoading', 'error']),
    showActionButtons() {
      return !['PayrollForm', 'PayrollList', 'PayrollDownload'].includes(this.$route.name);
    }
  },
  methods: {
    ...mapActions('payroll', ['fetchPayrolls']),
    handlePayrollSelection(payrollId) {
      this.selectedPayrollId = payrollId;
    },
    async fetchInitialData() {
      try {
        this.localLoading = true;
        await this.fetchPayrolls();
      } catch (error) {
        console.error('Error loading payroll data:', error);
      } finally {
        this.localLoading = false;
      }
    },
  },
  created() {
    this.fetchInitialData();
  }
}
</script>

<style scoped>
.payroll-management-container {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.header-section {
  text-align: center;
  margin-bottom: 2rem;
  padding: 0 15px;
}

.header-section h1 {
  color: #4a148c;
  font-size: clamp(1.8rem, 4vw, 2.2rem);
  margin-bottom: 0.5rem;
  font-weight: 600;
  line-height: 1.2;
}

.header-section .subtitle {
  color: #6c757d;
  font-size: clamp(0.95rem, 2vw, 1.1rem);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.5;
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
  gap: 1.5rem;
  margin-top: 1.5rem;
  padding: 0 15px;
}

.dashboard-card {
  background: white;
  border-radius: 10px;
  padding: 1.5rem;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(123, 44, 191, 0.2);
  color: #4a148c;
  text-decoration: none;
  position: relative;
  overflow: hidden;
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.dashboard-card:hover:not(.disabled-card) {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(123, 44, 191, 0.1);
  border-color: rgba(123, 44, 191, 0.4);
}

.dashboard-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #7b2cbf, #9d4edd);
}

.disabled-card {
  opacity: 0.6;
  cursor: not-allowed;
}

.disabled-card::before {
  background: #6c757d;
}

.card-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(123, 44, 191, 0.1);
  border-radius: 50%;
  flex-shrink: 0;
}

.card-icon svg {
  stroke: #7b2cbf;
  width: 24px;
  height: 24px;
}

.disabled-card .card-icon svg {
  stroke: #6c757d;
}

.dashboard-card h3 {
  margin-bottom: 0.75rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: #4a148c;
}

.disabled-card h3 {
  color: #6c757d;
}

.dashboard-card p {
  color: #6c757d;
  font-size: 0.95rem;
  line-height: 1.5;
  margin: 0;
}

.nested-view {
  margin-top: 2.5rem;
  padding: 1.5rem;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(123, 44, 191, 0.2);
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(123, 44, 191, 0.1);
  border-radius: 50%;
  border-top-color: #7b2cbf;
  animation: spin 1s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-overlay p {
  margin-top: 1rem;
  color: #4a148c;
  font-size: 1.1rem;
}

/* Responsive Adjustments */
@media (max-width: 992px) {
  .dashboard-cards {
    gap: 1.25rem;
  }
  
  .dashboard-card {
    padding: 1.25rem;
    min-height: 200px;
  }
}

@media (max-width: 768px) {
  .payroll-management-container {
    padding: 15px;
  }
  
  .header-section {
    margin-bottom: 1.5rem;
  }
  
  .dashboard-cards {
    grid-template-columns: 1fr;
    max-width: 400px;
    margin-left: auto;
    margin-right: auto;
  }
  
  .dashboard-card {
    min-height: auto;
    padding: 1.5rem;
  }
}

@media (max-width: 480px) {
  .header-section {
    text-align: left;
    padding: 0 10px;
  }
  
  .dashboard-cards {
    padding: 0 10px;
  }
  
  .dashboard-card {
    padding: 1.25rem;
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
    margin-bottom: 1rem;
  }
  
  .dashboard-card h3 {
    font-size: 1.2rem;
  }
  
  .dashboard-card p {
    font-size: 0.9rem;
  }
  
  .nested-view {
    padding: 1rem;
    margin-top: 1.5rem;
  }
}
</style>