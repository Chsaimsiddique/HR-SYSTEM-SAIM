<template>
  <div class="hr-login-container">
    <div class="hr-login-glass">
      <div class="hr-login-header">
        <div class="hr-logo">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
          <span>HR<span class="logo-highlight">Pro</span></span>
        </div>
        <h2>Welcome Back</h2>
        <p class="hr-subtitle">Sign in to manage your workforce</p>
      </div>

      <form @submit.prevent="loginUser" class="hr-login-form">
        <div class="input-group">
          <label>Email or Employee ID</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            <input v-model="email" type="text" placeholder="your@mail.com" required>
          </div>
        </div>

        <div class="input-group">
          <label>Password</label>
          <div class="input-field">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            <input v-model="password" type="password" placeholder="******" required>
            <a href="#" class="show-password">
              <!-- <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg> -->
            </a>
          </div>
        </div>

        <!--<div class="form-options">
          <label class="remember-me">
            <input type="checkbox">
            <span>Remember me</span>
          </label>
          <a href="#" class="forgot-password">Forgot password?</a>
        </div>-->

        <button type="submit" class="login-btn">
          <span>Sign In</span>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M5 12h14"></path>
            <path d="M12 5l7 7-7 7"></path>
          </svg>
        </button>

        <div class="divider">
          <span>or</span>
        </div>

        <button type="button" class="signup-btn" @click="$router.push('/signup')">
          Create company account
        </button>
      </form>
    </div>

    <div class="hr-login-footer">
      <p>© 2023 HRPro Management System</p>
      <div class="footer-links">
        <a href="#">Privacy</a>
        <a href="#">Terms</a>
        <a href="#">Help Center</a>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "LoginPage",
  data() {
    return {
      email: "",
      password: "",
    };
  },
  methods: {
    async loginUser() {
      const credentials = {
        email: this.email,
        password: this.password,
      };

      try {
        await this.$store.dispatch("auth/login", credentials);
        alert("Login successful!");
        this.$router.push("/dashboard");
      } catch (error) {
        console.error(error.response?.data || error.message);
        alert("Login failed. Please check your credentials.");
      }
    },
  },
};
</script>

<style scoped>
.hr-login-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f9f0ff 0%, #e6f0ff 100%);
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

.hr-login-container::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(156,39,176,0.05) 0%, transparent 70%);
  z-index: 0;
}

.hr-login-glass {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(123, 44, 191, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 440px;
  z-index: 1;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.hr-login-header {
  text-align: center;
  margin-bottom: 32px;
}

.hr-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 24px;
  font-weight: 700;
  color: #4a148c;
  margin-bottom: 20px;
}

.hr-logo svg {
  width: 32px;
  height: 32px;
  stroke: #7b2cbf;
}

.logo-highlight {
  color: #7b2cbf;
}

.hr-login-header h2 {
  color: #2d033b;
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.hr-subtitle {
  color: #6b7280;
  font-size: 15px;
  margin: 0;
}

.hr-login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  color: #4b5563;
  font-size: 14px;
  font-weight: 500;
}

.input-field {
  position: relative;
  display: flex;
  align-items: center;
}

.input-field svg {
  position: absolute;
  left: 16px;
  color: #7b2cbf;
}

.input-field input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 15px;
  color: #111827;
  background-color: #f9fafb;
  transition: all 0.3s ease;
}

.input-field input:focus {
  outline: none;
  border-color: #7b2cbf;
  box-shadow: 0 0 0 3px rgba(123, 44, 191, 0.1);
  background-color: #fff;
}

.show-password {
  position: absolute;
  right: 16px;
  color: #9ca3af;
  cursor: pointer;
}

.show-password:hover {
  color: #7b2cbf;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4b5563;
  cursor: pointer;
}

.remember-me input {
  accent-color: #7b2cbf;
}

.forgot-password {
  color: #7b2cbf;
  text-decoration: none;
  font-weight: 500;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-btn {
  background: linear-gradient(135deg, #7b2cbf 0%, #9c27b0 100%);
  color: white;
  border: none;
  border-radius: 12px;
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(123, 44, 191, 0.1);
}

.login-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(123, 44, 191, 0.15);
}

.login-btn:active {
  transform: translateY(0);
}

.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #9ca3af;
  font-size: 14px;
}

.divider::before, .divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background-color: #e5e7eb;
}

.signup-btn {
  background-color: white;
  color: #7b2cbf;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 16px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.signup-btn:hover {
  background-color: #f9f5ff;
  border-color: #d8b4fe;
}

.hr-login-footer {
  margin-top: 40px;
  text-align: center;
  color: #6b7280;
  font-size: 13px;
  z-index: 1;
}

.footer-links {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 12px;
}

.footer-links a {
  color: #6b7280;
  text-decoration: none;
}

.footer-links a:hover {
  color: #7b2cbf;
  text-decoration: underline;
}

@media (max-width: 480px) {
  .hr-login-glass {
    padding: 32px 24px;
  }
  
  .hr-login-header h2 {
    font-size: 24px;
  }
  
  .hr-subtitle {
    font-size: 14px;
  }
}
</style>