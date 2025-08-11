<template>
  <Layout>
    <template v-slot>
      <div class="employee-list-container">
        <div class="list-header">
          <h2>Employee List</h2>
          <p class="subtitle">Manage all employee records in your organization</p>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Loading employees...</p>
        </div>

        <!-- Empty state -->
        <div v-else-if="!users.length" class="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <h3>No Employees Found</h3>
          <p>Add your first employee to get started</p>
          <router-link to="/employee/form" class="btn-primary">
            Add Employee
          </router-link>
        </div>

        <!-- Data table -->
        <div v-else class="table-responsive">
          <table class="employee-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Employee</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(user, index) in users" :key="user.id">
                <td class="index">{{ index + 1 }}</td>
                <td class="employee-info">
                  <div class="employee-name">{{ user.name }}</div>
                  <div class="employee-id">ID: {{ user.id }}</div>
                </td>
                <td class="contact-info">
                  <div class="email">{{ user.email }}</div>
                  <div class="phone" v-if="user.phone">{{ user.phone }}</div>
                  <div class="phone text-muted" v-else>No phone</div>
                </td>
                <td class="role">
                  <span class="role-badge" :class="roleClass(user.role)">
                    {{ user.role }}
                  </span>
                </td>
                <td class="status">
                  <span class="status-badge" :class="user.is_active ? 'active' : 'inactive'">
                    {{ user.is_active ? "Active" : "Inactive" }}
                  </span>
                </td>
                <td class="actions">
                  <button class="btn-view" @click="viewUser(user)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  </button>
                  <button class="btn-edit" @click="openEdit(user)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M12 20h9"></path>
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path>
                    </svg>
                  </button>
                  <button class="btn-delete" @click="deleteUser(user.id)">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Edit Modal -->
        <div v-if="showEditModal" class="modal-overlay" @click.self="closeEdit">
          <div class="modal-content">
            <div class="modal-header">
              <h3>Edit Employee</h3>
              <button class="modal-close" @click="closeEdit">
                &times;
              </button>
            </div>
            <div class="modal-body">
              <form @submit.prevent="saveEdit">
                <div class="form-group">
                  <label>Full Name</label>
                  <input v-model="editForm.name" type="text" required />
                </div>
                <div class="form-group">
                  <label>Email Address</label>
                  <input v-model="editForm.email" type="email" required />
                </div>
                <div class="form-group">
                  <label>Phone Number</label>
                  <input v-model="editForm.phone" type="tel" />
                </div>
                <div class="form-group">
                  <label>Role</label>
                  <select v-model="editForm.role" required>
                    <option value="">Select Role</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                  </select>
                </div>
                <div class="form-actions">
                  <button type="button" class="btn-secondary" @click="closeEdit">
                    Cancel
                  </button>
                  <button type="submit" class="btn-primary">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Layout>
</template>

<script>
import Layout from "@/components/Layout.vue";
import { listUsers, deleteUserApi, updateUserPost } from "@/services/authService";

export default {
  name: "EmployeeList",
  components: { Layout },
  data() {
    return {
      users: [],
      loading: true,
      showEditModal: false,
      editForm: {
        id: null,
        name: "",
        email: "",
        phone: "",
        role: ""
      }
    };
  },
  methods: {
    async fetchUsers() {
      this.loading = true;
      try {
        const response = await listUsers();
        this.users = response?.data?.data?.data || response?.data?.data || response?.data || [];
      } catch (error) {
        console.error("Failed to fetch users:", error);
        this.users = [];
      } finally {
        this.loading = false;
      }
    },

    viewUser(user) {
      this.$router.push({ 
        path: `/employee/profile/${user.id}`,
        query: { 
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.is_active ? 'Active' : 'Inactive'
        }
      });
    },

    async deleteUser(userId) {
      if (!confirm("Are you sure you want to delete this employee?")) return;
      try {
        await deleteUserApi(userId);
        await this.fetchUsers();
      } catch (error) {
        console.error("Failed to delete user:", error);
        alert("Failed to delete employee. Please try again.");
      }
    },

    openEdit(user) {
      this.editForm = {
        id: user.id,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role: user.role || ""
      };
      this.showEditModal = true;
    },

    closeEdit() {
      this.showEditModal = false;
      this.editForm = { id: null, name: "", email: "", phone: "", role: "" };
    },

    async saveEdit() {
      try {
        await updateUserPost(this.editForm.id, {
          name: this.editForm.name,
          email: this.editForm.email,
          phone: this.editForm.phone,
          role: this.editForm.role
        });
        await this.fetchUsers();
        this.closeEdit();
      } catch (error) {
        console.error("Failed to update user:", error);
        alert("Failed to update employee. Please try again.");
      }
    },

    roleClass(role) {
      return role ? role.toLowerCase() : '';
    }
  },
  mounted() {
    this.fetchUsers();
  }
};
</script>

<style scoped>
.employee-list-container {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.list-header {
  margin-bottom: 2rem;
}

.list-header h2 {
  color: #4a148c;
  font-size: 1.8rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.list-header .subtitle {
  color: #6c757d;
  font-size: 1rem;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.loading-state p {
  margin-top: 1rem;
  color: #6c757d;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border: 0.25rem solid rgba(123, 44, 191, 0.2);
  border-top-color: #7b2cbf;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 3rem;
  background: #f9f9f9;
  border-radius: 0.5rem;
  margin-top: 1rem;
}

.empty-state svg {
  stroke: #7b2cbf;
  margin-bottom: 1rem;
}

.empty-state h3 {
  color: #4a148c;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #6c757d;
  margin-bottom: 1.5rem;
}

.employee-table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 0.5rem;
  overflow: hidden;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1);
}

.employee-table thead {
  background-color: #7b2cbf;
  color: white;
}

.employee-table th {
  padding: 1rem;
  text-align: left;
  font-weight: 500;
}

.employee-table td {
  padding: 1rem;
  border-bottom: 1px solid #f0f0f0;
}

.employee-info .employee-name {
  font-weight: 500;
  color: #333;
}

.employee-info .employee-id {
  font-size: 0.8rem;
  color: #6c757d;
}

.contact-info .email {
  font-weight: 500;
}

.contact-info .phone {
  font-size: 0.9rem;
  margin-top: 0.25rem;
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
}

.role-badge.admin {
  background-color: rgba(123, 44, 191, 0.1);
  color: #7b2cbf;
}

.role-badge.manager {
  background-color: rgba(33, 150, 243, 0.1);
  color: #2196f3;
}

.role-badge.employee {
  background-color: rgba(76, 175, 80, 0.1);
  color: #4caf50;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.active {
  background-color: rgba(76, 175, 80, 0.1);
  color: #4caf50;
}

.status-badge.inactive {
  background-color: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.actions {
  display: flex;
  gap: 0.5rem;
}

.actions button {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 0.25rem;
  cursor: pointer;
  transition: all 0.2s;
}

.actions button svg {
  stroke-width: 2;
}

.btn-view {
  background-color: rgba(33, 150, 243, 0.1);
  color: #2196f3;
}

.btn-view:hover {
  background-color: rgba(33, 150, 243, 0.2);
}

.btn-edit {
  background-color: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.btn-edit:hover {
  background-color: rgba(255, 193, 7, 0.2);
}

.btn-delete {
  background-color: rgba(244, 67, 54, 0.1);
  color: #f44336;
}

.btn-delete:hover {
  background-color: rgba(244, 67, 54, 0.2);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 0.5rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.modal-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: #4a148c;
  font-size: 1.25rem;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 0 0.5rem;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #4a148c;
  font-weight: 500;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 0.25rem;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #7b2cbf;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 2rem;
}

.btn-primary {
  background-color: #7b2cbf;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.25rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #6a1b9a;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #333;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 0.25rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-secondary:hover {
  background-color: #e0e0e0;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .employee-table thead {
    display: none;
  }

  .employee-table tr {
    display: block;
    margin-bottom: 1rem;
    border-radius: 0.5rem;
    box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1);
  }

  .employee-table td {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 1rem;
    border-bottom: 1px solid #f0f0f0;
  }

  .employee-table td::before {
    content: attr(data-label);
    font-weight: 500;
    color: #4a148c;
    margin-right: 1rem;
  }

  .employee-table td.index {
    display: none;
  }

  .employee-table td.actions {
    justify-content: flex-end;
    border-bottom: none;
  }

  .employee-info,
  .contact-info {
    flex-direction: column;
    align-items: flex-start;
  }

  .modal-content {
    max-width: 100%;
    margin: 0 1rem;
  }
}

@media (max-width: 480px) {
  .employee-list-container {
    padding: 1rem;
  }

  .list-header h2 {
    font-size: 1.5rem;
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