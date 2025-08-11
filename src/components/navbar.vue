<!-- navbar.vue -->
<template>
  <nav class="navbar navbar-expand-lg navbar-light custom-navbar">
    <div class="container-fluid">
      <button class="navbar-toggler d-lg-none" type="button" aria-label="Toggle sidebar" @click="$emit('toggle-sidebar')">
        <span class="navbar-toggler-icon"></span>
      </button>
      <router-link class="navbar-brand" :to="{ path: '/dashboard', query: { email: authUser.email } }">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
          <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
          <line x1="12" y1="22.08" x2="12" y2="12"></line>
        </svg>
        <span>HR Command Center</span>
      </router-link>

      <!-- <span v-if="authUser" class="navbar-text user-name-display">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
        {{ authUser.name || authUser.email }}
      </span> -->
    </div>
  </nav>
</template>

<script>
export default {
  name: 'navBar',
  data() {
    return {
      authUser: null
    };
  },
  created() {
    const user = localStorage.getItem('authUser');
    if (user) {
      this.authUser = JSON.parse(user);
    }
  }
}
</script>

<style scoped>
.custom-navbar {
  background-color: #7b2cbf !important;
  color: white;
  box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
  margin-top: 0 !important;
  padding-top: 0 !important;
}

.custom-navbar .navbar-brand {
  color: white !important;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.1rem;
}

.custom-navbar .navbar-brand svg {
  stroke-width: 2;
}

.user-name-display {
  margin-left: 15px;
  font-weight: 600;
  color: white;
  font-size: 1rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.user-name-display svg {
  stroke-width: 2;
}
</style>