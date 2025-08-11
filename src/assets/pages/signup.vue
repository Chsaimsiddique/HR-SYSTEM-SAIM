<template>
  <div class="hr-signup-container">
    <div class="hr-signup-glass">
      <div class="hr-signup-header">
        <div class="hr-logo">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span>HR<span class="logo-highlight">Pro</span></span>
        </div>
        <h2>Create Account</h2>
      </div>

      <form @submit.prevent="registerUser" class="hr-signup-form">
        <div class="compact-input-group">
          <label>Full Name</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <input v-model="name" type="text" placeholder="John Doe" required>
          </div>
        </div>

        <div class="compact-input-group">
          <label>Phone</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
            </svg>
            <input v-model="phone" type="text" placeholder="+1 (555) 123-4567" required>
          </div>
        </div>

        <div class="compact-input-group">
          <label>Email</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            <input v-model="email" type="email" placeholder="your@company.com" required>
          </div>
        </div>

        <div class="compact-input-group">
          <label>Password</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <input v-model="password" type="password" placeholder="*******" required>
          </div>
        </div>

        <div class="compact-input-group">
          <label>Role</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <input v-model="role" type="text" class="readonly-input" readonly>
          </div>
        </div>

        <!-- <div class="terms-agreement">
          <label class="checkbox-container">
            <input type="checkbox" required>
            <span class="checkmark"></span>
            <span>I agree to the <a href="#">Terms</a> and <a href="#">Privacy Policy</a></span>
          </label>
        </div> -->

        <button type="submit" class="signup-btn">
          Register
        </button>

        <div class="login-link">
          Already have an account? <router-link to="/login">Login</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
export default {
  name: "SignupPage",
  data() {
    return {
      name: "",
      phone: "",
      email: "",
      password: "",
      role: "admin",
    };
  },
  methods: {
    async registerUser() {
      const userData = {
        name: this.name,
        phone: this.phone,
        email: this.email,
        password: this.password,
        role: this.role,
      };

      try {
        await this.$store.dispatch("auth/register", userData);
        alert("Registration successful!");
        this.$router.push("/login");
      } catch (error) {
        console.error(error.response?.data || error.message);
        alert("Registration failed.");
      }
    },
  },
};
</script>

<style scoped>
.hr-signup-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #f9f0ff 0%, #e6f0ff 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

.hr-signup-glass {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(123, 44, 191, 0.1);
  padding: 30px;
  width: 100%;
  max-width: 440px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.hr-signup-header {
  text-align: center;
  margin-bottom: 24px;
}

.hr-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 22px;
  font-weight: 700;
  color: #4a148c;
  margin-bottom: 12px;
}

.hr-logo svg {
  width: 28px;
  height: 28px;
  stroke: #7b2cbf;
}

.logo-highlight {
  color: #7b2cbf;
}

.hr-signup-header h2 {
  color: #2d033b;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 4px;
}

.hr-signup-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.compact-input-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.compact-input-group label {
  color: #4b5563;
  font-size: 13px;
  font-weight: 500;
  padding-left: 4px;
}

.input-field {
  position: relative;
  display: flex;
  align-items: center;
}

.input-field svg {
  position: absolute;
  left: 14px;
  color: #7b2cbf;
}

.input-field input {
  width: 100%;
  padding: 12px 14px 12px 42px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 14px;
  color: #111827;
  background-color: #f9fafb;
}

.readonly-input {
  background-color: #f3f4f6 !important;
  color: #6b7280 !important;
}

.input-field input:focus {
  outline: none;
  border-color: #7b2cbf;
  box-shadow: 0 0 0 2px rgba(123, 44, 191, 0.1);
}

.terms-agreement {
  margin: 8px 0 4px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4b5563;
  font-size: 13px;
  cursor: pointer;
}

.checkbox-container input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
  height: 0;
  width: 0;
}

.checkmark {
  position: relative;
  height: 16px;
  width: 16px;
  background-color: #f9fafb;
  border: 1px solid #d1d5db;
  border-radius: 4px;
}

.checkbox-container input:checked ~ .checkmark {
  background-color: #7b2cbf;
  border-color: #7b2cbf;
}

.checkmark:after {
  content: "";
  position: absolute;
  display: none;
  left: 5px;
  top: 2px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.checkbox-container input:checked ~ .checkmark:after {
  display: block;
}

.checkbox-container a {
  color: #7b2cbf;
  text-decoration: none;
  font-weight: 500;
}

.signup-btn {
  background: linear-gradient(135deg, #7b2cbf 0%, #9c27b0 100%);
  color: white;
  border: none;
  border-radius: 10px;
  padding: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 8px;
}

.signup-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(123, 44, 191, 0.2);
}

.login-link {
  text-align: center;
  color: #6b7280;
  font-size: 13px;
  margin-top: 12px;
}

.login-link a {
  color: #7b2cbf;
  text-decoration: none;
  font-weight: 500;
}

@media (max-width: 480px) {
  .hr-signup-glass {
    padding: 24px 20px;
  }
  
  .hr-logo {
    font-size: 20px;
  }
  
  .hr-logo svg {
    width: 24px;
    height: 24px;
  }
  
  .hr-signup-header h2 {
    font-size: 22px;
  }
  
  .input-field input {
    padding: 10px 12px 10px 38px;
  }
}
</style>