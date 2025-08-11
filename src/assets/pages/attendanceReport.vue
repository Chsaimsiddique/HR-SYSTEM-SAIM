<template>
  <Layout>
    <div class="attendance-report">
      <h2 class="page-title">Attendance Report</h2>

      <!-- ✅ Check-In / Check-Out Buttons -->
      <div class="check-buttons">
       <button @click="handleCheckIn" class="btn me-2" style="background-color: #7b2cbf;">Check In</button>
<button @click="handleCheckOut" class="btn" style="background-color: #7b2cbf;">Check Out</button>

        <div v-if="checkMessage" class="success">{{ checkMessage }}</div>
        <div v-if="checkError" class="error">{{ checkError }}</div>
      </div>

      <div v-if="errorMessage" class="error">{{ errorMessage }}</div>

      <!-- Attendance Table -->
      <table v-if="attendanceList.length > 0" class="attendance-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Employee Name</th>
            <th>Date</th>
            <th>Check In</th>
            <th>Check Out</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="attendance in attendanceList" :key="attendance.id">
            <td>{{ attendance.id }}</td>
            <td>{{ attendance.user ? attendance.user.name : 'N/A' }}</td>
            <td>{{ formatDate(attendance.check_in) }}</td>
            <td>{{ formatTime(attendance.check_in) }}</td>
            <td>{{ formatTime(attendance.check_out) }}</td>
          </tr>
        </tbody>
      </table>

      <div v-else class="no-data">No attendance records found.</div>

      <!-- Leave Request Section -->
      <div class="leave-request">
        <h3>Request Leave</h3>
        <form @submit.prevent="submitLeaveRequest">
          <label for="start">Start Date:</label>
          <input type="date" v-model="leave.start_date" required />

          <label for="end">End Date:</label>
          <input type="date" v-model="leave.end_date" required />

          <label for="reason">Reason:</label>
          <textarea v-model="leave.reason" rows="3" required></textarea>

          <button type="submit" style="background-color: #7b2cbf;">Submit Leave Request</button>
        </form>

        <div v-if="leaveMessage" class="success">{{ leaveMessage }}</div>
        <div v-if="leaveError" class="error">{{ leaveError }}</div>
      </div>
    </div>
  </Layout>
</template>

<script>
import Layout from '@/components/Layout.vue';
import {
  getAttendanceReport,
  checkIn,
  checkOut,
  submitLeaveRequest,
} from '@/services/authService';

export default {
  name: 'AttendanceReport',
  components: {
    Layout
  },
  data() {
    return {
      attendanceList: [],
      errorMessage: '',
      leave: {
        start_date: '',
        end_date: '',
        reason: ''
      },
      leaveMessage: '',
      leaveError: '',
      checkMessage: '',
      checkError: ''
    };
  },
  async created() {
    await this.loadAttendance();
  },
  methods: {
    formatDate(dateTime) {
      return dateTime?.split(' ')[0] || '';
    },
    formatTime(dateTime) {
      return dateTime?.split(' ')[1] || '';
    },
    async loadAttendance() {
      try {
        const response = await getAttendanceReport();
        if (response && response.status && Array.isArray(response.data)) {
          this.attendanceList = response.data;
        } else {
          this.attendanceList = [];
        }
      } catch (error) {
        this.errorMessage = error.message || 'Failed to load attendance records.';
        console.error('Error fetching attendance:', error);
      }
    },
    async submitLeaveRequest() {
      this.leaveMessage = '';
      this.leaveError = '';
      try {
        const res = await submitLeaveRequest(this.leave);
        if (res.status) {
          this.leaveMessage = 'Leave request submitted successfully.';
          this.leave.start_date = '';
          this.leave.end_date = '';
          this.leave.reason = '';
        } else {
          this.leaveError = res.message || 'Failed to submit leave request.';
        }
      } catch (err) {
        this.leaveError = err.message || 'Error while submitting leave request.';
        console.error('Leave request error:', err);
      }
    },
    // ✅ Check-In method
    async handleCheckIn() {
      this.checkMessage = '';
      this.checkError = '';
      try {
        const res = await checkIn();
        if (res.status) {
          this.checkMessage = 'Checked in successfully.';
          await this.loadAttendance(); // refresh list
        } else {
          this.checkError = res.message || 'Check-in failed.';
        }
      } catch (err) {
        this.checkError = err.message || 'Error during check-in.';
      }
    },
    // ✅ Check-Out method
    async handleCheckOut() {
      this.checkMessage = '';
      this.checkError = '';
      try {
        const res = await checkOut();
        if (res.status) {
          this.checkMessage = 'Checked out successfully.';
          await this.loadAttendance(); // refresh list
        } else {
          this.checkError = res.message || 'Check-out failed.';
        }
      } catch (err) {
        this.checkError = err.message || 'Error during check-out.';
      }
    }
  }
};
</script>

<style scoped>
.attendance-report {
  padding: 20px;
  font-family: Arial, sans-serif;
}
.page-title {
  font-size: 24px;
  margin-bottom: 20px;
  font-weight: bold;
}
.attendance-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 30px;
}
.attendance-table th,
.attendance-table td {
  border: 1px solid #ddd;
  padding: 8px;
}
.attendance-table th {
  background-color: #f2f2f2;
}
.no-data {
  margin-top: 20px;
  font-style: italic;
  color: #777;
}
.error {
  color: red;
  margin-top: 10px;
}
.success {
  color: green;
  margin-top: 10px;
}

/* Leave Request Styles */
.leave-request {
  border-top: 1px solid #ccc;
  padding-top: 20px;
}
.leave-request h3 {
  font-size: 20px;
  margin-bottom: 15px;
}
.leave-request label {
  display: block;
  margin-top: 10px;
}
.leave-request input,
.leave-request textarea {
  width: 100%;
  padding: 8px;
  margin-top: 5px;
  box-sizing: border-box;
}
.leave-request button {
  margin-top: 15px;
  padding: 10px 20px;
  background-color: #4caf50;
  color: white;
  border: none;
  cursor: pointer;
}
.leave-request button:hover {
  background-color: #45a049;
}

/* ✅ Check-in/out styles */
.check-buttons {
  margin-bottom: 20px;
}
.check-buttons button {
  margin-right: 10px;
  padding: 10px 20px;
  background-color: #2196f3;
  color: white;
  border: none;
  cursor: pointer;
}
.check-buttons button:hover {
  background-color: #1976d2;
}
</style>
