<!-- sideBar.vue -->
<template>
  <div>
    <nav
      id="sidebarMenu"
      :class="['d-md-block', 'bg-light', 'sidebar', { collapse: !visible, show: visible }]"
    >
      <div class="position-sticky pt-3">
        <ul class="nav flex-column">
          <li class="nav-item">
            <router-link class="nav-link" to="/employee" active-class="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              <span>Employee</span>
            </router-link>
          </li>
          
          <li class="nav-item">
            <router-link class="nav-link" to="/attendance" active-class="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>Attendance</span>
            </router-link>
          </li>
          
          <li class="nav-item">
            <router-link class="nav-link" to="/payroll" active-class="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="12" y1="1" x2="12" y2="23"></line>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
              </svg>
              <span>Pay Roll</span>
            </router-link>
          </li>
          
          <li class="nav-item">
            <router-link class="nav-link" to="/performance" active-class="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
              </svg>
              <span>Performance</span>
            </router-link>
          </li>
          
          <li class="nav-item">
            <router-link class="nav-link" to="/announcement" active-class="active">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 4H2v16h20V4z"></path>
                <path d="M7 8h10M7 12h10M7 16h5"></path>
              </svg>
              <span>Announcement</span>
            </router-link>
          </li>
          
          <li class="nav-item mt-4">
            <button @click="logout" class="btn btn-logout">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                <polyline points="16 17 21 12 16 7"></polyline>
                <line x1="21" y1="12" x2="9" y2="12"></line>
              </svg>
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>
    </nav>
  </div>
</template>

<script>
export default {
  name: 'sideBar',
  props: {
    visible: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    logout() {
      localStorage.removeItem('authUser');
      this.$router.push('/login');
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 250px;
  height: 100vh;
  background-color: #f8f9fa;
  border-right: 1px solid #e0aaff;
  padding-top: 1rem;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #4a148c;
  font-weight: 500;
  padding: 12px 16px;
  border-radius: 8px;
  margin: 4px 12px;
  transition: all 0.2s ease;
}

.nav-link:hover {
  background-color: #f3e5ff;
  color: #7b2cbf;
}

.nav-link.active {
  background-color: #7b2cbf;
  color: white !important;
}

.nav-link svg {
  stroke-width: 2;
}

.btn-logout {
  display: flex;
  align-items: center;
  gap: 12px;
  width: calc(100% - 24px);
  margin: 0 12px;
  padding: 12px 16px;
  background-color: transparent;
  color: #4a148c;
  font-weight: 500;
  border: none;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.btn-logout:hover {
  background-color: #f3e5ff;
  color: #7b2cbf;
}

.btn-logout:focus {
  outline: none;
  box-shadow: none;
}
</style>