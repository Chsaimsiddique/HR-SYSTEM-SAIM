<template>
  <Layout>
    <template v-slot>
      <div class="employee-management-container">
        <div class="header-section">
          <h1>Employee Management</h1>
          <p class="subtitle">
            Manage your organization's employees efficiently with our comprehensive system
          </p>
        </div>

        <div class="dashboard-cards">
          <router-link 
            to="/employee/list" 
            class="dashboard-card"
            v-wave
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3>Employee List</h3>
            <p>View all employees and manage their information</p>
          </router-link>

          <router-link 
            to="/employee/form" 
            class="dashboard-card"
            v-wave
          >
            <div class="card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20h9"></path>
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
              </svg>
            </div>
            <h3>Add Employee</h3>
            <p>Create new employee profiles</p>
          </router-link>
        </div>
      </div>
    </template>
  </Layout>
</template>

<script>
import Layout from "@/components/Layout.vue";
import {
  listUsers,
  createUser,
  updateUser,
  softDeleteUser,
  restoreUser,
} from "@/services/authService";

export default {
  name: "EmployeePage",
  components: { Layout },
  data() {
    return {
      users: [],
      loading: false,
      activeView: "list", // 'list' or 'form'
      form: { id: null, name: "", email: "" },
    };
  },
  computed: {
    activeUsers() {
      return this.users.filter((u) => !u.deleted_at);
    },
    deletedUsers() {
      return this.users.filter((u) => u.deleted_at);
    },
  },
  methods: {
    async fetchUsers() {
      this.loading = true;
      const res = await listUsers();
      this.users = res.data || [];
      this.loading = false;
    },
    openForm(user) {
      this.activeView = "form";
      if (user) this.form = { ...user };
      else this.form = { id: null, name: "", email: "" };
    },
    async submitForm() {
      try {
        if (this.form.id) {
          await updateUser(this.form.id, {
            name: this.form.name,
            email: this.form.email,
          });
        } else {
          await createUser({
            name: this.form.name,
            email: this.form.email,
          });
        }
        await this.fetchUsers(); // Refresh list
        this.activeView = "list"; // Go back to list
      } catch (err) {
        console.error("Form submission failed:", err);
      }
    },
    async softDelete(id) {
      try {
        await softDeleteUser(id); // calls API
        await this.fetchUsers(); // refresh UI
      } catch (err) {
        console.error("Soft delete failed:", err);
      }
    },
    async restore(id) {
      await restoreUser(id);
      await this.fetchUsers();
    },
  },
  mounted() {
    this.fetchUsers();
  },
};
</script>

<style scoped>
.employee-management-container {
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
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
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
  .employee-management-container {
    padding: 15px;
  }
  
  .header-section {
    margin-bottom: 1.5rem;
  }
  
  .dashboard-cards {
    grid-template-columns: 1fr;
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
}
</style>