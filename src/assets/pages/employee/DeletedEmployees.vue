<template>
  <div>
    <h2>Deleted Employees</h2>
    <button @click="fetchDeleted">Refresh</button>

    <ul>
      <li v-for="user in deletedUsers" :key="user.id">
        {{ user.name }} - {{ user.email }}
        <button @click="restore(user.id)">Restore</button>
      </li>
    </ul>
  </div>
</template>

<script>
import {
  listUsers,
  restoreUser
} from '@/services/authService';

export default {
  data() {
    return {
      deletedUsers: []
    };
  },
  methods: {
    async fetchDeleted() {
      try {
        const res = await listUsers();
        this.deletedUsers = (res.data.data || []).filter(u => u.deleted_at !== null);
      } catch (error) {
        console.error('Fetch Deleted Error:', error.response?.data || error.message);
      }
    },
    async restore(id) {
      try {
        await restoreUser(id);
        this.fetchDeleted();
      } catch (error) {
        console.error('Restore Error:', error.response?.data || error.message);
      }
    }
  },
  mounted() {
    this.fetchDeleted();
  }
};
</script>
