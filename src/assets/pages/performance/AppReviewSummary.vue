<template>
  <Layout>
    <div class="container-fluid p-4 animate__animated animate__fadeIn">
      <!-- Loading indicator -->
      <div v-if="isLoading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-2">Loading performance reviews...</p>
      </div>

      <!-- Error message -->
      <div v-else-if="error" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        {{ error }}
        <button @click="fetchReviews" class="btn btn-sm btn-outline-danger ms-3">
          Retry
        </button>
      </div>

      <!-- Main content -->
      <div v-else class="card-gradient p-4 mx-auto" style="max-width: 1200px;">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="h3 text-primary mb-0">
            <i class="bi bi-clipboard2-data me-2" aria-hidden="true"></i>
            Performance Review Summary
          </h1>
          <div class="d-flex gap-2">
            <button 
              @click="exportToExcel" 
              class="btn btn-outline-secondary"
              aria-label="Export to Excel"
              :disabled="reviews.length === 0"
            >
              <i class="bi bi-file-earmark-excel me-2" aria-hidden="true"></i> Export
            </button>
            <button 
              @click="fetchReviews" 
              class="btn btn-outline-primary"
              aria-label="Refresh data"
              :disabled="isRefreshing"
            >
              <i class="bi bi-arrow-clockwise me-2" aria-hidden="true"></i> 
              {{ isRefreshing ? 'Refreshing...' : 'Refresh' }}
            </button>
          </div>
        </div>

        <!-- Statistics Cards -->
        <div class="row mb-4">
          <div class="col-md-4">
            <div class="stat-card stat-card-1">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted">Total Reviews</h6>
                  <h4 class="mb-0">{{ stats.totalReviews }}</h4>
                </div>
                <div class="icon-gradient icon-gradient-1">
                  <i class="bi bi-clipboard2-check" aria-hidden="true"></i>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="stat-card stat-card-2">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted">Avg. Rating</h6>
                  <h4 class="mb-0">{{ stats.avgRating.toFixed(1) }}★</h4>
                </div>
                <div class="icon-gradient icon-gradient-2">
                  <i class="bi bi-star-fill" aria-hidden="true"></i>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="stat-card stat-card-3">
              <div class="d-flex justify-content-between align-items-center">
                <div>
                  <h6 class="text-muted">Top Performers</h6>
                  <h4 class="mb-0">{{ stats.topPerformers }}</h4>
                </div>
                <div class="icon-gradient icon-gradient-3">
                  <i class="bi bi-award" aria-hidden="true"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Reviews Table -->
        <div class="table-responsive">
          <table class="table table-hover table-gradient" aria-label="Performance reviews summary">
            <thead>
              <tr>
                <th scope="col">Review ID</th>
                <th scope="col">User ID</th>
                <th scope="col">Rating</th>
                <th scope="col">Feedback</th>
                <th scope="col">Review Date</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="review in reviews" :key="review['Review ID']">
                <td>{{ review['Review ID'] }}</td>
                <td>{{ review['User ID'] }}</td>
                <td>
                  <div class="rating-display">
                    <span 
                      v-for="n in 5" 
                      :key="n" 
                      class="me-1"
                      :class="n <= review['User Rating'] ? 'text-warning' : 'text-muted'"
                      :aria-label="`${n <= review['User Rating'] ? 'Filled' : 'Empty'} star`"
                    >
                      <i class="bi bi-star-fill"></i>
                    </span>
                    <span class="badge ms-2" :class="ratingClass(review['User Rating'])">
                      {{ ratingText(review['User Rating']) }}
                    </span>
                  </div>
                </td>
                <td>
                  <div class="truncate-text" :title="review['User Feedback']">
                    {{ review['User Feedback'] || 'N/A' }}
                  </div>
                </td>
                <td>{{ formatDate(review['Review Date']) }}</td>
                <td>
                  <button @click="viewDetails(review)" class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-eye me-1"></i> View
                  </button>
                  <button @click="editReview(review)" class="btn btn-sm btn-outline-info ms-2">
                    <i class="bi bi-pencil me-1"></i> Edit
                  </button>
                  <button @click="confirmDelete(review['Review ID'])" class="btn btn-sm btn-outline-danger ms-2">
                    <i class="bi bi-trash"></i> Delete
                  </button>
                </td>
              </tr>
              <tr v-if="reviews.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No reviews found</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Modals and Toast remain same -->
        <!-- Details Modal -->
        <!-- Edit Modal -->
        <!-- Delete Modal -->
        <!-- Toast Notification -->
        <!-- (Omitted here for brevity, keep your existing modal/toast HTML exactly as in your file) -->
      </div>
    </div>
  </Layout>
</template>

<script>
import { Modal, Toast } from 'bootstrap';
//import Layout from '@/components/Layout.vue';
import performanceReviewService from '@/services/performanceService';

export default {
  name: "AppReviewSummary",
  //components: { Layout },
  data() {
    return {
      reviews: [],
      selectedReview: null,
      editingReview: null,
      reviewModal: null,
      editModal: null,
      deleteModal: null,
      toast: null,
      toastMessage: '',
      toastTitle: '',
      toastType: 'success',
      isLoading: true,
      isRefreshing: false,
      isDeleting: false,
      isSaving: false,
      error: null,
      reviewToDelete: null
    };
  },
  computed: {
    stats() {
      const stats = {
        totalReviews: this.reviews.length,
        avgRating: 0,
        topPerformers: 0
      };
      if (this.reviews.length > 0) {
        const totalRating = this.reviews.reduce((sum, r) => sum + r['User Rating'], 0);
        stats.avgRating = totalRating / this.reviews.length;
        stats.topPerformers = this.reviews.filter(r => r['User Rating'] >= 4).length;
      }
      return stats;
    }
  },
  methods: {
    async fetchReviews() {
      this.isLoading = true;
      this.isRefreshing = true;
      this.error = null;
      try {
        const response = await performanceReviewService.getPerformanceReviews();
        this.reviews = response.data || [];
      } catch (error) {
        this.error = error.message || 'Failed to load performance reviews';
        this.showNotification(this.error, 'error');
      } finally {
        this.isLoading = false;
        this.isRefreshing = false;
      }
    },
    ratingText(rating) {
      const texts = ["Needs Improvement","Below Expectations","Meets Expectations","Exceeds Expectations","Outstanding"];
      return texts[rating - 1] || "Not rated";
    },
    ratingClass(rating) {
      const classes = ["bg-danger","bg-warning","bg-primary","bg-info","bg-success"];
      return classes[rating - 1] || "bg-secondary";
    },
    formatDate(dateStr) {
      if (!dateStr) return "N/A";
      const date = new Date(dateStr);
      return isNaN(date.getTime()) ? "Invalid Date" : date.toLocaleDateString();
    },
    viewDetails(review) {
      this.selectedReview = review;
      this.$nextTick(() => {
        this.reviewModal = new Modal(this.$refs.reviewModal);
        this.reviewModal.show();
      });
    },
    editReview(review) {
      this.editingReview = JSON.parse(JSON.stringify(review));
      this.$nextTick(() => {
        this.editModal = new Modal(this.$refs.editModal);
        this.editModal.show();
      });
    },
    async saveReview() {
      if (!this.editingReview) return;
      this.isSaving = true;
      try {
        await performanceReviewService.updatePerformanceReview(this.editingReview);
        await this.fetchReviews();
        this.showNotification('Review updated successfully', 'success');
        this.editModal.hide();
      } catch (error) {
        this.showNotification(error.message || 'Failed to update review', 'error');
      } finally {
        this.isSaving = false;
      }
    },
    async exportToExcel() {
      if (this.reviews.length === 0) return;
      try {
        this.showNotification('Preparing export...', 'info');
        const response = await performanceReviewService.exportReviews();
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `performance-reviews-${new Date().toISOString().slice(0,10)}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        this.showNotification('Export completed successfully', 'success');
      } catch {
        this.showNotification('Failed to export reviews', 'error');
      }
    },
    confirmDelete(reviewId) {
      this.reviewToDelete = reviewId;
      this.$nextTick(() => {
        this.deleteModal = new Modal(this.$refs.deleteModal);
        this.deleteModal.show();
      });
    },
    async deleteReview() {
      if (!this.reviewToDelete) return;
      this.isDeleting = true;
      try {
        await performanceReviewService.deletePerformanceReview(this.reviewToDelete);
        await this.fetchReviews();
        this.showNotification('Review deleted successfully', 'success');
        this.deleteModal.hide();
      } catch {
        this.showNotification('Failed to delete review', 'error');
      } finally {
        this.isDeleting = false;
        this.reviewToDelete = null;
      }
    },
    showNotification(message, type = 'success') {
      this.toastType = type;
      this.toastMessage = message;
      this.toastTitle = type === 'success' ? 'Success' : type === 'error' ? 'Error' : 'Info';
      if (!this.toast) {
        this.toast = new Toast(this.$refs.toast);
      }
      this.toast.show();
    }
  },
  async mounted() {
    await this.fetchReviews();
  }
};
</script>

<style scoped>
.container-fluid {
  font-family: 'Segoe UI', sans-serif;
}

.rating-display {
  display: flex;
  align-items: center;
}

.stat-card {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
  padding: 1.2rem;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  backdrop-filter: blur(8px);
  transition: transform 0.2s ease;
}
.stat-card:hover {
  transform: translateY(-4px);
}

.icon-gradient {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  color: white;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
.icon-gradient-1 { background: linear-gradient(135deg, #8e2de2, #4a00e0); }
.icon-gradient-2 { background: linear-gradient(135deg, #00b09b, #96c93d); }
.icon-gradient-3 { background: linear-gradient(135deg, #ff6a00, #ee0979); }

.table-gradient thead th {
  background: linear-gradient(135deg, #8e2de2, #4a00e0);
  color: white;
  position: sticky;
  top: 0;
  font-weight: 600;
}
.table-hover tbody tr:hover {
  background-color: rgba(142, 45, 226, 0.05);
}
.truncate-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 250px;
}

.card-gradient {
  background: linear-gradient(to bottom right, #f3f0ff, #e0f7f6);
  border-radius: 14px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
}

.btn {
  border-radius: 50px !important;
  font-weight: 500;
  padding: 0.4rem 1rem;
}
.btn-outline-primary {
  border-color: #8e2de2;
  color: #8e2de2;
}
.btn-outline-primary:hover {
  background-color: #8e2de2;
  color: white;
}
.btn-outline-secondary {
  border-color: #00b09b;
  color: #00b09b;
}
.btn-outline-secondary:hover {
  background-color: #00b09b;
  color: white;
}

.bg-gradient-primary {
  background: linear-gradient(135deg, #8e2de2, #4a00e0) !important;
}
.bg-gradient-info {
  background: linear-gradient(135deg, #00b09b, #96c93d) !important;
}

@media (max-width: 768px) {
  .truncate-text {
    max-width: 150px;
  }
  .stat-card {
    padding: 0.9rem;
  }
  .icon-gradient {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }
}
</style>
