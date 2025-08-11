<template>
  <Layout>
    <div class="container-fluid p-4">
      <div class="card-modern p-4 mx-auto" style="max-width: 900px;">
        <!-- Header -->
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="h4 mb-0 text-teal">
            <i class="bi bi-clipboard2-check me-2" aria-hidden="true"></i>
            Quarterly Performance Review
          </h1>
          <div class="d-flex gap-2">
            <button @click="$router.go(-1)" class="btn btn-pill btn-tertiary btn-sm" aria-label="Go back">
              <i class="bi bi-arrow-left me-1"></i> Back
            </button>
          </div>
        </div>

        <!-- Form -->
        <form @submit.prevent="submitReview" novalidate>
          <div class="row g-3 mb-4">
            <div class="col-md-6">
              <label for="employeeSelect" class="form-label">Employee <span class="text-danger">*</span></label>
              <select
                id="employeeSelect"
                v-model.number="review.employeeId"
                @change="loadEmployeeTasks"
                class="form-select-modern"
                :disabled="loading"
                required
              >
                <option disabled value="">Select Employee</option>
                <option v-for="emp in employees" :key="emp.id" :value="emp.id">
                  {{ emp.name }} <small class="text-muted">({{ emp.department || 'N/A' }})</small>
                </option>
              </select>
            </div>

            <div class="col-md-6">
              <label for="quarterSelect" class="form-label">Quarter <span class="text-danger">*</span></label>
              <select id="quarterSelect" v-model="review.quarter" class="form-select-modern" :disabled="loading" required>
                <option value="Q1">Q1 (Jan–Mar)</option>
                <option value="Q2">Q2 (Apr–Jun)</option>
                <option value="Q3">Q3 (Jul–Sep)</option>
                <option value="Q4">Q4 (Oct–Dec)</option>
              </select>
            </div>
          </div>

          <!-- Tasks -->
          <div class="mb-4">
            <label class="form-label">Tasks Completed <span class="text-danger">*</span></label>
            <div class="card-modern-light">
              <div class="card-body">
                <div v-if="filteredTasks.length">
                  <div v-for="task in filteredTasks" :key="task.id" class="form-check mb-2">
                    <input
                      type="checkbox"
                      class="form-check-input-modern"
                      :id="`task-${task.id}`"
                      :value="task.id"
                      v-model="review.taskIds"
                      :disabled="loading"
                    />
                    <label class="form-check-label" :for="`task-${task.id}`">
                      <span class="fw-semibold">{{ task.name }}</span>
                      <small class="text-muted d-block">{{ task.description || 'No description' }}</small>
                    </label>
                  </div>
                </div>

                <div v-else class="text-muted mb-2">No tasks available for the selected employee.</div>

                <div class="d-flex gap-2">
                  <button
                    type="button"
                    class="btn btn-pill btn-outline-primary"
                    @click="openTaskModal"
                    :disabled="loading || !review.employeeId"
                    aria-label="Add new task"
                  >
                    <i class="bi bi-plus me-1"></i> Add New Task
                  </button>

                  <button
                    type="button"
                    class="btn btn-pill btn-outline-secondary"
                    @click="prefillSampleTasks"
                    :disabled="loading || !review.employeeId"
                    aria-label="Prefill sample tasks"
                  >
                    Prefill Tasks
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Rating -->
          <div class="mb-4">
            <label class="form-label">Performance Rating <span class="text-danger">*</span></label>
            <div class="card-modern-light">
              <div class="card-body text-center">
                <div class="rating-stars mb-2" role="radiogroup" aria-label="Rating">
                  <button
                    v-for="n in 5"
                    :key="n"
                    type="button"
                    class="btn-star"
                    :class="n <= review.rating ? 'active-star' : ''"
                    @click="setRating(n)"
                    :disabled="loading"
                    :aria-pressed="n <= review.rating"
                    :title="ratingLabel(n)"
                  >
                    <i class="bi bi-star-fill fs-3" aria-hidden="true"></i>
                  </button>
                </div>
                <div><span class="badge bg-teal rounded-pill px-3 py-2">{{ ratingText }}</span></div>
              </div>
            </div>
          </div>

          <!-- Achievements & Improvements -->
          <div class="mb-3">
            <label for="achievements" class="form-label">Key Achievements</label>
            <textarea id="achievements" v-model="review.achievements" rows="3" class="form-control-modern" :disabled="loading" placeholder="Summarize achievements..."></textarea>
          </div>

          <div class="mb-3">
            <label for="improvements" class="form-label">Areas for Improvement</label>
            <textarea id="improvements" v-model="review.improvements" rows="3" class="form-control-modern" :disabled="loading" placeholder="Suggest improvements..."></textarea>
          </div>

          <div class="mb-4">
            <label for="comments" class="form-label">Overall Comments <span class="text-danger">*</span></label>
            <textarea id="comments" v-model="review.comments" rows="3" class="form-control-modern" :disabled="loading" placeholder="Provide overall feedback..." required></textarea>
          </div>

          <!-- Actions -->
          <div class="d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-pill btn-secondary" @click="resetForm" :disabled="loading">
              Reset Form
            </button>

            <button type="submit" class="btn btn-pill btn-primary" :disabled="loading">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              {{ loading ? 'Processing...' : 'Submit Review' }}
            </button>
          </div>
        </form>
      </div>

      <!-- Task Modal -->
      <div class="modal fade" id="taskModal" tabindex="-1" aria-labelledby="taskModalLabel" aria-hidden="true" ref="taskModal">
        <div class="modal-dialog modal-sm modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header bg-gradient-teal text-white">
              <h5 class="modal-title" id="taskModalLabel">Add New Task</h5>
              <button type="button" class="btn-close btn-close-white" @click="closeTaskModal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Task Name <span class="text-danger">*</span></label>
                <input v-model="newTask.name" type="text" class="form-control-modern" placeholder="Task name" />
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea v-model="newTask.description" class="form-control-modern" rows="2" placeholder="Optional description"></textarea>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary btn-pill" @click="closeTaskModal">Cancel</button>
              <button type="button" class="btn btn-primary btn-pill" @click="addTask" :disabled="!newTask.name">
                Add Task
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Toast -->
      <div class="position-fixed bottom-0 end-0 p-3" style="z-index: 1200;">
        <div ref="toast" class="toast" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="toast-header" :class="toastHeaderClass">
            <strong class="me-auto">{{ toastTitle }}</strong>
            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
          <div class="toast-body">{{ toastMessage }}</div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>

import { Modal, Toast } from 'bootstrap';
//import Layout from '@/components/Layout.vue';
import performanceReviewService from '@/services/performanceService'; // expecting createPerformanceReview(payload)

export default {
  name: 'AppReviewForm',
  //components: { Layout },
  data() {
    return {
      employees: [
        { id: 1, name: 'Ali Khan', department: 'IT' },
        { id: 2, name: 'Sara Ahmed', department: 'HR' },
        { id: 3, name: 'Omar Malik', department: 'Finance' },
      ],
      allTasks: [
        { id: 1, employeeId: 1, name: 'Project Alpha', description: 'Complete documentation' },
        { id: 2, employeeId: 1, name: 'Website Redesign', description: 'Implement UI components' },
        { id: 3, employeeId: 2, name: 'Client Support', description: 'Handle support tickets' },
        { id: 4, employeeId: 3, name: 'Budget Planning', description: 'Prepare budget report' },
      ],
      review: {
        employeeId: '',
        quarter: `Q${Math.floor(new Date().getMonth() / 3) + 1}`,
        taskIds: [],
        rating: 0,
        achievements: '',
        improvements: '',
        comments: '',
        reviewer: 'Manager Name',
      },
      newTask: { name: '', description: '', employeeId: null },
      filteredTasks: [],
      loading: false,
      taskModalInstance: null,
      toastInstance: null,
      toastMessage: '',
      toastType: 'success',
      toastTitle: '',
    };
  },
  computed: {
    ratingText() {
      const labels = ['Needs Improvement', 'Below Expectations', 'Meets Expectations', 'Exceeds Expectations', 'Outstanding'];
      return this.review.rating > 0 ? labels[this.review.rating - 1] : 'Not rated';
    },
    isFormValid() {
      // keep validation but allow user to click submit -> the method will notify if invalid
      return (
        this.review.employeeId &&
        this.review.quarter &&
        this.review.rating > 0 &&
        this.review.taskIds.length > 0 &&
        this.review.comments.trim()
      );
    },
    toastHeaderClass() {
      if (this.toastType === 'success') return 'bg-success text-white';
      if (this.toastType === 'error') return 'bg-danger text-white';
      return 'bg-secondary text-white';
    }
  },
  methods: {
    loadEmployeeTasks() {
      if (!this.review.employeeId) {
        this.filteredTasks = [];
        return;
      }
      // ensure numeric comparison
      this.filteredTasks = this.allTasks.filter(t => Number(t.employeeId) === Number(this.review.employeeId));
      this.newTask.employeeId = this.review.employeeId;
      // reset selected taskIds for new employee
      this.review.taskIds = [];
    },

    // rating helpers
    setRating(n) {
      if (this.loading) return;
      this.review.rating = n;
    },
    ratingLabel(n) {
      const labels = ['Needs Improvement', 'Below Expectations', 'Meets Expectations', 'Exceeds Expectations', 'Outstanding'];
      return labels[n - 1] || '';
    },

    // open/close task modal safely via ref
    openTaskModal() {
      if (!this.review.employeeId) {
        this.showNotification('Please select an employee first', 'error');
        return;
      }
      if (!this.taskModalInstance && this.$refs.taskModal) {
        this.taskModalInstance = new Modal(this.$refs.taskModal);
      }
      this.newTask = { name: '', description: '', employeeId: this.review.employeeId };
      this.taskModalInstance.show();
    },
    closeTaskModal() {
      if (this.taskModalInstance) this.taskModalInstance.hide();
    },

    // add new task locally (and attach to current employee)
    addTask() {
      if (!this.newTask.name || !this.review.employeeId) {
        this.showNotification('Task name and employee are required', 'error');
        return;
      }
      const id = Date.now();
      const task = { id, employeeId: this.review.employeeId, name: this.newTask.name.trim(), description: (this.newTask.description || '').trim() };
      this.allTasks.push(task);
      this.filteredTasks.push(task);
      if (!this.review.taskIds.includes(id)) this.review.taskIds.push(id);
      this.closeTaskModal();
      this.showNotification('Task added successfully', 'success');
    },

    // optional helper to prefill tasks — convenience for testing
    prefillSampleTasks() {
      const sample = [
        { id: Date.now() + 1, employeeId: this.review.employeeId, name: 'Rapid Task 1', description: 'Auto-added' },
        { id: Date.now() + 2, employeeId: this.review.employeeId, name: 'Rapid Task 2', description: 'Auto-added' }
      ];
      this.allTasks.push(...sample);
      this.filteredTasks.push(...sample);
      this.showNotification('Sample tasks added', 'success');
    },

    // show toast via bootstrap Toast instance
    showNotification(message, type = 'success') {
      this.toastMessage = message;
      this.toastType = type === 'error' ? 'error' : 'success';
      this.toastTitle = type === 'error' ? 'Error' : 'Success';
      if (!this.toastInstance && this.$refs.toast) {
        this.toastInstance = new Toast(this.$refs.toast, { delay: 3500 });
      }
      if (this.toastInstance) {
        this.toastInstance.show();
      } else {
        // fallback to alert
        // eslint-disable-next-line no-alert
        alert(`${type.toUpperCase()}: ${message}`);
      }
    },

    // Submit: try API, otherwise fallback to localStorage
    async submitReview() {
      // Basic client-side validation and friendly message
      if (!this.review.employeeId || !this.review.rating || this.review.taskIds.length === 0 || !this.review.comments.trim()) {
        this.showNotification('Please complete all required fields before submitting.', 'error');
        return;
      }

      const payload = {
        ...this.review,
        date: new Date().toISOString(),
        tasks: this.allTasks.filter(t => this.review.taskIds.includes(t.id)),
      };

      this.loading = true;

      try {
        // Primary: call API service if available
        if (performanceReviewService && typeof performanceReviewService.createPerformanceReview === 'function') {
          await performanceReviewService.createPerformanceReview(payload);
          this.showNotification('Performance review submitted (API).', 'success');
        } else {
          // If the service is missing, treat as fallback
          throw new Error('API service not available');
        }
      } catch (err) {
        // If API fails for any reason, fallback to localStorage and inform user
        console.warn('API submit failed — falling back to localStorage:', err);
        try {
          const saved = JSON.parse(localStorage.getItem('performanceReviews') || '[]');
          saved.push(payload);
          localStorage.setItem('performanceReviews', JSON.stringify(saved));
          this.showNotification('API failed — saved locally (fallback).', 'error');
        } catch (saveErr) {
          console.error('Failed to save locally', saveErr);
          this.showNotification('Failed to submit review. Please try again.', 'error');
          this.loading = false;
          return;
        }
      } finally {
        // Reset UI and form
        this.loading = false;
        this.resetForm();
      }
    },

    resetForm() {
      this.review = {
        employeeId: '',
        quarter: `Q${Math.floor(new Date().getMonth() / 3) + 1}`,
        taskIds: [],
        rating: 0,
        achievements: '',
        improvements: '',
        comments: '',
        reviewer: 'Manager Name',
      };
      this.filteredTasks = [];
    }
  },

  mounted() {
    // instantiate toast so showNotification works
    if (this.$refs.toast) this.toastInstance = new Toast(this.$refs.toast, { delay: 3500 });

    // instantiate task modal (lazy-safe)
    if (this.$refs.taskModal) this.taskModalInstance = new Modal(this.$refs.taskModal);

    // load any persisted tasks/reviews from localStorage into component state (non-destructive)
    try {
      const savedTasks = JSON.parse(localStorage.getItem('performanceTasks') || 'null');
      if (Array.isArray(savedTasks)) this.allTasks = savedTasks.concat(this.allTasks);
    } catch (e) {
      // ignore parse errors
    }
  },

  beforeUnmount() {
    // clean up modal/toast instances
    try {
      if (this.taskModalInstance) this.taskModalInstance.dispose();
      if (this.toastInstance) this.toastInstance.dispose();
    } catch (e) {
      // ignore cleanup errors
    }
  }
};
</script>

<style scoped>
/* Typography */
.container-fluid { font-family: 'Inter', system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; }

/* Card modern */
.card-modern {
  background: linear-gradient(180deg, #ffffff 0%, #f8fbfb 100%);
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(16, 24, 40, 0.06);
}

/* Light inner section */
.card-modern-light {
  background: #ffffff;
  border-radius: 8px;
  border: 1px solid #eef2f6;
}

/* Pills for buttons */
.btn-pill { border-radius: 999px !important; padding: 0.45rem 1rem !important; font-weight: 600; }
.btn-tertiary { background: transparent; border: 1px solid #6c757d; color: #495057; }
.btn-tertiary:hover { background:#6c757d; color:white; }

/* Primary button teal gradient */
.btn-primary {
  background: linear-gradient(135deg, #0ea5a4, #4ade80) !important;
  color: white !important;
  border: none !important;
}
.btn-primary:disabled { opacity: 0.7; }

/* Inputs */
.form-control-modern, .form-select-modern {
  border-radius: 8px;
  border: 1px solid #d7e2e8;
  padding: 0.5rem 0.75rem;
  background: #fff;
}
.form-control-modern:focus, .form-select-modern:focus { outline: none; box-shadow: 0 0 0 3px rgba(14,165,164,0.08); border-color: #0ea5a4; }

/* Checkboxes */
.form-check-input-modern:checked { background-color: #0ea5a4; border-color: #0ea5a4; }

/* Rating stars */
.rating-stars { display:flex; justify-content:center; gap:0.6rem; }
.btn-star { background:none; border:none; color:#bfc9cf; transition: transform .15s, color .15s; padding:0; }
.btn-star:hover { transform: scale(1.15); color: #ffbf00; }
.btn-star.active-star { color:#ffbf00; transform: scale(1.2); }

/* Badges */
.bg-teal { background: linear-gradient(90deg, #0ea5a4, #4ade80); color: #fff; }

/* Modal header gradient */
.bg-gradient-teal { background: linear-gradient(135deg,#0ea5a4,#4ade80) !important; }

/* Toast header colors */
.toast-header.bg-success { background: linear-gradient(135deg,#16a34a,#34d399); color:white; }
.toast-header.bg-danger { background: linear-gradient(135deg,#dc2626,#f97316); color:white; }

/* Responsive tweaks */
@media (max-width: 576px) {
  .card-modern { padding: 1rem; }
  .rating-stars .bi { font-size: 1.5rem; }
}
</style>
