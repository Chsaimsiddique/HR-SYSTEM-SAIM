// src/store/index.js
import Vue from 'vue';
import Vuex from 'vuex';
import createPersistedState from 'vuex-persistedstate';
import auth from './modules/auth';
import employee from './modules/employee';
import attendance from './modules/attendance';
import payroll from './modules/payroll';

Vue.use(Vuex);

export default new Vuex.Store({
  modules: {
    auth,
    employee,
    attendance,
    payroll
  },
  plugins: [createPersistedState()],
});