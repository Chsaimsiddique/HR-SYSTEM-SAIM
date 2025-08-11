<template>
  <Layout>
    <div class="p-6">
      <h2 class="text-2xl font-bold mb-4">Announcements</h2>

      <!-- Create Form -->
      <CreateAnnouncement @announcement-posted="handleNewAnnouncement" />

      <!-- Announcement List -->
      <div v-if="announcements.length" class="mt-6 space-y-4">
        <div
          v-for="announcement in announcements"
          :key="announcement.id"
          class="p-4 bg-gray-100 border rounded"
        >
          <h3 class="font-semibold text-lg">{{ announcement.title }}</h3>
          <p class="text-sm text-gray-700">{{ announcement.message }}</p>
          <p class="text-xs text-gray-500 mt-1">
            Posted: {{ formatDate(announcement.created || announcement.date) }}
          </p>
        </div>
      </div>
      <div v-else class="mt-4 text-gray-500">No announcements yet.</div>
    </div>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue';
import CreateAnnouncement from './CreateAnnouncement.vue';
import { getAnnouncements } from '@/services/authService';

export default {
  name: 'AnnouncementsHere',
  components: {
    Layout,
    CreateAnnouncement
  },
  data() {
    return {
      announcements: []
    };
  },
  mounted() {
    this.fetchAnnouncements();
  },
  methods: {
    async fetchAnnouncements() {
      try {
        const response = await getAnnouncements();
        if (response?.data && Array.isArray(response.data)) {
          this.announcements = response.data.reverse();
        } else {
          console.warn('No announcement data found');
        }
      } catch (error) {
        console.error('Failed to load announcements:', error);
      }
    },
    handleNewAnnouncement(newAnnouncement) {
      this.announcements.unshift(newAnnouncement);
    },
    formatDate(dateStr) {
      if (!dateStr) return 'N/A';
      return new Date(dateStr).toLocaleString();
    }
  }
};
</script>
