<template>
  <Layout>
    <div class="employee-form-container">
      <div class="form-header">
        <h1>{{ isEdit ? 'Edit Employee' : 'Add Employee' }}</h1>
        <p class="subtitle">
          {{ isEdit ? 'Update employee information' : 'Create a new employee profile' }}
        </p>
      </div>

      <form @submit.prevent="submit" class="employee-form">
        <!-- Name -->
        <div class="form-group">
          <label>Name</label>
          <input 
            v-model="form.name" 
            class="form-control" 
            required 
            placeholder="Enter full name"
          />
        </div>

        <!-- Email -->
        <div class="form-group">
          <label>Email</label>
          <input 
            v-model="form.email" 
            type="email" 
            class="form-control" 
            required 
            placeholder="Enter email address"
          />
        </div>

        <!-- Phone -->
        <div class="form-group">
          <label>Phone</label>
          <input 
            v-model="form.phone" 
            class="form-control" 
            placeholder="Enter phone number"
          />
        </div>

        <!-- Role dropdown -->
        <div class="form-group">
          <label>Role</label>
          <select v-model="form.role" class="form-control" required>
            <option value="" disabled>Select role</option>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Employee">Employee</option>
          </select>
        </div>

        <!-- Submit button -->
        <button type="submit" class="submit-btn" v-wave>
          {{ isEdit ? 'Update Employee' : 'Create Employee' }}
        </button>
      </form>
    </div>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue';
import axios from 'axios';
import { updateUser, listUsers } from '@/services/authService';

export default {
  components: { Layout },
  data() {
    return {
      form: { id: null, name: '', email: '', phone: '', role: '' },
      isEdit: false,
    };
  },
  async mounted() {
    const id = this.$route.params.userId;
    if (id) {
      this.isEdit = true;
      const res = await listUsers();
      // API response is nested: data.data.data
      const user = res?.data?.data?.data?.find(u => u.id === parseInt(id));
      if (user) {
        this.form = { ...user };
      }
    }
  },
  methods: {
    async submit() {
      if (this.isEdit) {
        await updateUser(this.form.id, this.form);
      } else {
        // Direct API call to POST /users
        await axios.post('http://13.61.143.142/api/users', this.form);
      }
      this.$router.push('/employee/list');
    },
  },
};
</script>

<style scoped>
.employee-form-container {
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
}

.form-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.form-header h1 {
  color: #4a148c;
  font-size: clamp(1.8rem, 4vw, 2.2rem);
  margin-bottom: 0.5rem;
  font-weight: 600;
  line-height: 1.2;
}

.form-header .subtitle {
  color: #6c757d;
  font-size: clamp(0.95rem, 2vw, 1.1rem);
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.5;
}

.employee-form {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(123, 44, 191, 0.2);
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #4a148c;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid rgba(123, 44, 191, 0.3);
  border-radius: 6px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background-color: rgba(123, 44, 191, 0.03);
}

.form-control:focus {
  outline: none;
  border-color: #7b2cbf;
  box-shadow: 0 0 0 3px rgba(123, 44, 191, 0.1);
}

.form-control::placeholder {
  color: #adb5bd;
}

select.form-control {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%234a148c' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  background-size: 12px;
  padding-right: 2.5rem;
}

.submit-btn {
  width: 100%;
  padding: 0.75rem;
  background: linear-gradient(90deg, #7b2cbf, #9d4edd);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 0.5rem;
}

.submit-btn:hover {
  background: linear-gradient(90deg, #6a1b9a, #7b2cbf);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(123, 44, 191, 0.2);
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .employee-form-container {
    padding: 1.5rem;
  }
  
  .employee-form {
    padding: 1.5rem;
  }
}

@media (max-width: 480px) {
  .employee-form-container {
    padding: 1rem;
  }
  
  .form-header {
    text-align: left;
    margin-bottom: 1.5rem;
  }
  
  .form-control {
    padding: 0.65rem 0.9rem;
  }
}
</style>