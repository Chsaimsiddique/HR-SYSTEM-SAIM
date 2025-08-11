// src/store/modules/attendance.js
import { getAttendanceReport } from '@/services/authService';

const state = {
  attendanceList: [],
};

const mutations = {
  SET_ATTENDANCE(state, data) {
    state.attendanceList = data;
  },
};

const actions = {
  async fetchAttendance({ commit }) {
    try {
      const data = await getAttendanceReport();
      commit('SET_ATTENDANCE', data);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
      throw error;
    }
  },
};

const getters = {
  attendanceList: state => state.attendanceList,
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters,
};
