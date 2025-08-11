<template>
  <Layout>
    <div class="payroll-container p-4">
      <!-- Header Section -->
      <div class="header d-flex justify-content-between align-items-center mb-4">
        <h2 class="title mb-0">Payroll Management</h2>
        <div class="actions d-flex gap-2 flex-wrap">
          <button
            @click="exportToExcel"
            class="btn btn-outline-success export-btn"
            :disabled="isLoading"
            aria-label="Export payroll data to Excel"
          >
            <i class="bi bi-file-earmark-excel me-2"></i> Export
          </button>
          <button
            @click="addPayroll"
            class="btn btn-success add-btn"
            :disabled="isLoading"
            aria-label="Add new payroll record"
          >
            <i class="bi bi-plus-circle me-2"></i> Add Payroll
          </button>
        </div>
      </div>

      <!-- Payroll Table Card -->
      <div class="card payroll-card shadow-sm">
        <div class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-primary">
              <tr>
                <th>Employee</th>
                <th>Basic Pay</th>
                <th>Bonus</th>
                <th>Net Pay</th>
                <th>Pay Date</th>
                <th class="text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="payroll in payrolls"
                :key="payroll.id"
                class="payroll-row"
              >
                <td>
                  <div class="d-flex align-items-center">
                    <div
                      class="avatar me-3"
                      :style="{ backgroundColor: stringToColor(payroll.employee.name) }"
                      :title="payroll.employee.name"
                    >
                      {{ getInitials(payroll.employee.name) }}
                    </div>
                    <div>
                      <div class="fw-semibold employee-name">{{ payroll.employee.name }}</div>
                      <small class="text-muted employee-dept">{{ payroll.employee.department }}</small>
                    </div>
                  </div>
                </td>
                <td class="text-nowrap">${{ payroll.basic.toLocaleString() }}</td>
                <td class="text-nowrap">${{ payroll.bonus.toLocaleString() }}</td>
                <td class="fw-bold text-success text-nowrap">${{ payroll.netPay.toLocaleString() }}</td>
                <td class="text-nowrap">{{ formatDate(payroll.paymentDate) }}</td>
                <td class="text-center">
                  <div class="d-flex justify-content-center gap-2">
                    <button
                      @click="editPayroll(payroll)"
                      class="btn btn-sm btn-outline-primary"
                      title="Edit Payroll"
                      aria-label="Edit payroll"
                      type="button"
                    >
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button
                      @click="confirmDelete(payroll)"
                      class="btn btn-sm btn-outline-danger"
                      title="Delete Payroll"
                      aria-label="Delete payroll"
                      type="button"
                    >
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>

              <!-- Empty state -->
              <tr v-if="payrolls.length === 0 && !isLoading">
                <td colspan="6" class="text-center py-5 text-muted empty-state">
                  <i class="bi bi-clipboard-x fs-1 mb-3"></i>
                  <p class="fs-5 mb-0">No payroll records found</p>
                </td>
              </tr>

              <!-- Loading state -->
              <tr v-if="isLoading">
                <td colspan="6" class="text-center py-5">
                  <div
                    class="spinner-border text-primary"
                    role="status"
                    aria-hidden="true"
                  ></div>
                  <p class="mt-3 mb-0 fs-6">Loading payroll data...</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Payroll Form Modal -->
      <AppPayrollForm
        v-if="showForm"
        :payroll="selectedPayroll"
        :mode="formMode"
        @save="handleSave"
        @close="closeForm"
      />

      <!-- Delete Confirmation Modal -->
      <div
        v-if="showDeleteModal"
        class="modal-backdrop d-flex justify-content-center align-items-center"
        role="dialog"
        aria-modal="true"
        aria-labelledby="deleteModalTitle"
      >
        <div class="modal-content shadow-lg rounded">
          <div class="modal-header border-0 pb-0">
            <h5 id="deleteModalTitle" class="modal-title fw-bold">
              Confirm Delete
            </h5>
            <button
              type="button"
              class="btn-close"
              @click="showDeleteModal = false"
              aria-label="Close"
            ></button>
          </div>
          <div class="modal-body pt-0">
            <p>
              Are you sure you want to delete payroll record for
              <strong>{{ payrollToDelete && payrollToDelete.employee ? payrollToDelete.employee.name : '' }}</strong>
              (<em>{{ formatDate(payrollToDelete ? payrollToDelete.paymentDate : '') }}</em>)?
            </p>
            <p class="text-danger fst-italic">This action cannot be undone.</p>
          </div>
          <div class="modal-footer border-0 pt-0">
            <button
              type="button"
              class="btn btn-outline-secondary"
              @click="showDeleteModal = false"
              :disabled="isLoading"
            >
              Cancel
            </button>
            <button
              type="button"
              class="btn btn-danger d-flex align-items-center"
              @click="deletePayroll"
              :disabled="isLoading"
            >
              <span
                v-if="isLoading"
                class="spinner-border spinner-border-sm me-2"
                role="status"
                aria-hidden="true"
              ></span>
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </Layout>
</template>

<script>
import AppPayrollForm from "./AppPayrollForm.vue";
//import Layout from "@/components/Layout.vue";

export default {
  components: {
    AppPayrollForm
  },

  data() {
    return {
      showForm: false,
      showDeleteModal: false,
      selectedPayroll: null,
      payrollToDelete: null,
      formMode: "add",
      isLoading: false,
    };
  },
  computed: {
    payrolls() {
      return this.$store.getters["payroll/payrolls"];
    },
    employees() {
      return this.$store.getters["payroll/employees"];
    },
  },
  methods: {
    async fetchPayrolls() {
      this.isLoading = true;
      try {
        await this.$store.dispatch("payroll/fetchPayrolls");
      } catch (error) {
        console.error("Error fetching payrolls:", error);
        this.$toast.error("Failed to load payroll data");
      } finally {
        this.isLoading = false;
      }
    },
    addPayroll() {
      this.formMode = "add";
      this.selectedPayroll = {
        employee: { id: "", name: "" },
        basic: 0,
        bonus: 0,
        netPay: 0,
        paymentDate: new Date().toISOString().split("T")[0],
      };
      this.showForm = true;
    },
    editPayroll(payroll) {
      this.formMode = "edit";
      this.selectedPayroll = JSON.parse(JSON.stringify(payroll)); // Deep clone
      this.showForm = true;
    },
    confirmDelete(payroll) {
      this.payrollToDelete = payroll;
      this.showDeleteModal = true;
    },
    async deletePayroll() {
      if (!this.payrollToDelete) return;

      this.isLoading = true;
      try {
        await this.$store.dispatch("payroll/deletePayroll", this.payrollToDelete.id);
        this.showDeleteModal = false;
        this.$toast.success("Payroll deleted successfully");
      } catch (error) {
        console.error("Error deleting payroll:", error);
        this.$toast.error("Failed to delete payroll");
      } finally {
        this.isLoading = false;
      }
    },
    async handleSave(payrollData) {
      this.isLoading = true;
      try {
        if (this.formMode === "add") {
          await this.$store.dispatch("payroll/createPayroll", payrollData);
          this.$toast.success("Payroll created successfully");
        } else {
          await this.$store.dispatch("payroll/updatePayroll", payrollData);
          this.$toast.success("Payroll updated successfully");
        }
        this.closeForm();
      } catch (error) {
        console.error("Error saving payroll:", error);
        this.$toast.error(error.response?.data?.message || "Failed to save payroll");
      } finally {
        this.isLoading = false;
      }
    },
    closeForm() {
      this.showForm = false;
      this.selectedPayroll = null;
      this.formMode = "add";
    },
    exportToExcel() {
      this.$store.dispatch("payroll/exportToExcel");
    },
    formatDate(date) {
      if (!date) return "";
      const d = new Date(date);
      return d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    },
    getInitials(name) {
      if (!name) return "";
      const names = name.trim().split(" ");
      if (names.length === 1) return names[0].charAt(0).toUpperCase();
      return (names[0].charAt(0) + names[1].charAt(0)).toUpperCase();
    },
    stringToColor(str) {
      if (!str) return "#ccc";
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      let color = "#";
      for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xff;
        color += ("00" + value.toString(16)).substr(-2);
      }
      return color;
    },
  },
  created() {
    this.fetchPayrolls();
  },
};
</script>

<style scoped>
.payroll-container {
  background-color: #f8fafc;
  min-height: 100vh;
  font-family: "Poppins", sans-serif;
}

.header {
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #dee2e6;
}

.title {
  font-size: 1.75rem;
  font-weight: 600;
  color: #212529;
}

.actions button {
  min-width: 120px;
}

.payroll-card {
  border-radius: 0.5rem;
  background-color: #fff;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  font-weight: 600;
  font-size: 1rem;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}

.employee-name {
  font-size: 1rem;
  font-weight: 600;
  color: #343a40;
}

.employee-dept {
  font-size: 0.85rem;
}

.payroll-row:hover {
  background-color: #e9f5f7;
  cursor: pointer;
}

.empty-state i {
  color: #adb5bd;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(33, 37, 41, 0.5);
  z-index: 1050;
}

.modal-content {
  width: 100%;
  max-width: 460px;
  background-color: #fff;
  border-radius: 0.375rem;
  padding: 1rem;
}

.btn-close {
  border: none;
  background: transparent;
  font-size: 1.25rem;
  cursor: pointer;
}

.btn-close:hover {
  color: #dc3545;
}
</style>
