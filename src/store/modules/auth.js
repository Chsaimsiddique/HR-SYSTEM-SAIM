// src/store/modules/auth.js
import { login, register } from '@/services/authService';

const state = {
  user: JSON.parse(localStorage.getItem('authUser')) || null,
  token: localStorage.getItem('token') || null,
};

const mutations = {
  SET_USER(state, user) {
    state.user = user;
    localStorage.setItem('authUser', JSON.stringify(user));
  },
  SET_TOKEN(state, token) {
    state.token = token;
    localStorage.setItem('token', token);
  },
  LOGOUT(state) {
    state.user = null;
    state.token = null;
    localStorage.removeItem('authUser');
    localStorage.removeItem('token');
  },
};

const actions = {
  async login({ commit }, credentials) {
    const data = await login(credentials);
    commit('SET_USER', data.data.user);
    commit('SET_TOKEN', data.data.token);
  },

  async register(_, userData) {
    await register(userData);
  },

  logout({ commit }) {
    commit('LOGOUT');
  },
};

const getters = {
  isAuthenticated: (state) => !!state.token,
  getUser: (state) => state.user,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
