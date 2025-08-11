<template>
  <Layout>
    <template v-slot>
      <div class="performance-management-container">
        <div class="header-section">
          <h1>Performance Management</h1>
          <p class="subtitle">
            Track employee reviews, manage evaluations, and monitor performance effectively
          </p>
        </div>

        <div class="dashboard-cards">
          <router-link 
            to="/performance/summary" 
            class="dashboard-card"
            v-wave
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 3v18h18"></path>
                <path d="M18 17V9"></path>
                <path d="M13 17V5"></path>
                <path d="M8 17v-3"></path>
              </svg>
            </div>
            <h3>Review Summary</h3>
            <p>View overall performance reviews</p>
          </router-link>

          <router-link 
            to="/performance/form" 
            class="dashboard-card"
            v-wave
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </div>
            <h3>Add Review</h3>
            <p>Create new performance reviews</p>
          </router-link>

          <router-link 
            to="/performance/evaluation" 
            class="dashboard-card"
            v-wave
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                <path d="M14.05 2a9 9 0 0 1 8 7.94"></path>
                <path d="M14.05 6A5 5 0 0 1 18 10"></path>
              </svg>
            </div>
            <h3>Task Evaluation</h3>
            <p>Evaluate employee tasks & progress</p>
          </router-link>
        </div>

        <!-- Nested content area -->
        <div class="nested-view">
          <router-view></router-view>
        </div>
      </div>
    </template>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue';

export default {
  name: 'PerformancePage',
  components: { Layout }
}
</script>

<style scoped>
.performance-management-container {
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

.dashboard-card:hover {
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

.dashboard-card h3 {
  margin-bottom: 0.75rem;
  font-size: 1.3rem;
  font-weight: 600;
  color: #4a148c;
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
  background: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(123, 44, 191, 0.1);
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
  .performance-management-container {
    padding: 15px;
  }
  
  .header-section {
    margin-bottom: 1.5rem;
  }
  
  .dashboard-cards {
    grid-template-columns: 1fr;
    max-width: 500px;
    margin-left: auto;
    margin-right: auto;
  }
  
  .nested-view {
    margin-top: 2rem;
    padding: 1.25rem;
  }
}

@media (max-width: 480px) {
  .header-section {
    text-align: left;
    padding: 0 10px;
  }
  
  .dashboard-cards {
    padding: 0 10px;
  gap: 1rem;
  margin-top: 1rem;
  }
  
  .dashboard-card {
    padding: 1.25rem;
    min-height: auto;
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
    margin-bottom: 1rem;
  }
  
  .nested-view {
    padding: 1rem;
    margin-top: 1.5rem;
  }
}
</style>