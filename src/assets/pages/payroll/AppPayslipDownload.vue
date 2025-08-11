<template>
  <div class="payslip-download">
    <h3>Payslip Download</h3>

    <div v-if="loadingPayrolls" class="loading">
      <small>Loading payrolls...</small>
    </div>

    <div v-else>
      <div v-if="payrolls.length">
        <label for="payrollSelect">Select Payroll:</label>
        <select v-model="selectedPayrollId" id="payrollSelect">
          <option value="" disabled>Select</option>
          <option
            v-for="payroll in payrolls"
            :key="String(payroll['Payroll ID'])"
            :value="payroll['Payroll ID']"
          >
            {{ payroll['Pay Date'] }} — Net: {{ payroll['Net Salary'] }}
          </option>
        </select>

        <div class="actions">
          <button
            class="btn"
            :disabled="!selectedPayrollId || isProcessing"
            @click="handleDownload"
          >
            <span v-if="isProcessing">Processing...</span>
            <span v-else>Download Payslip</span>
          </button>
        </div>
      </div>

      <div v-else class="no-data">
        <p>No payroll records found.</p>
      </div>
    </div>
  </div>
</template>

<script>
import { fetchPayrolls, generatePayslip, downloadPayslip } from "@/services/authService";

export default {
  name: "PayslipDownload",
  data() {
    return {
      payrolls: [],
      selectedPayrollId: "",
      loadingPayrolls: false,
      isProcessing: false
    };
  },
  created() {
    this.loadPayrolls();
  },
  methods: {
    async loadPayrolls() {
      try {
        this.loadingPayrolls = true;
        const res = await fetchPayrolls(); // uses your api axios instance + interceptor
        // API format (sample): { status: true, message: 'Payroll list', data: [ ... ] }
        // prefer res.data.data array if present
        this.payrolls = (res && res.data && (res.data.data || res.data)) || [];
        // If server returned the top-level array directly (res.data === array)
        if (Array.isArray(this.payrolls) && this.payrolls.length === 0 && res && Array.isArray(res.data)) {
          this.payrolls = res.data;
        }
      } catch (err) {
        console.error("Error fetching payrolls:", err.response || err);
        alert("Could not load payrolls.");
      } finally {
        this.loadingPayrolls = false;
      }
    },

    /**
     * Try to extract a usable payslip identifier or a direct download URL from
     * the generatePayslip response. We attempt several possible paths because
     * backend response shape can vary.
     *
     * Returns an object:
     *  { payslipId: <string|null>, downloadUrl: <string|null>, raw: <responseData> }
     */
    extractPayslipInfo(genRes) {
      const out = { payslipId: null, downloadUrl: null, raw: genRes };
      if (!genRes) return out;

      // Most axios responses have data on genRes.data
      const body = genRes.data !== undefined ? genRes.data : genRes;

      // quick check: if body itself is primitive (string or number) -> treat as id
      if (typeof body === "string" || typeof body === "number") {
        out.payslipId = String(body);
        return out;
      }

      // If body has a download_url or url
      if (body.download_url || body.downloadUrl || body.url) {
        out.downloadUrl = body.download_url || body.downloadUrl || body.url;
      }

      // Common pattern: { status: true, message: "", data: { id: 123 } }
      if (body.data) {
        const d = body.data;
        if (typeof d === "string" || typeof d === "number") {
          out.payslipId = String(d);
          return out;
        }
        if (d.id || d.payslip_id || d.payslipId) {
          out.payslipId = String(d.id || d.payslip_id || d.payslipId);
          return out;
        }
        // sometimes payload: { data: { payslip: { id: ... } } }
        if (d.payslip && (d.payslip.id || d.payslip.payslip_id)) {
          out.payslipId = String(d.payslip.id || d.payslip.payslip_id);
          return out;
        }
        // sometimes array inside data
        if (Array.isArray(d) && d.length && (d[0].id || d[0].payslip_id)) {
          out.payslipId = String(d[0].id || d[0].payslip_id);
          return out;
        }
        // fallback: maybe data contains a download_url
        if (d.download_url || d.downloadUrl) {
          out.downloadUrl = d.download_url || d.downloadUrl;
        }
      }

      // Another pattern: { payslipId: 'xxx' } or { id: 'xxx' } at top-level
      if (body.id || body.payslipId || body.payslip_id) {
        out.payslipId = String(body.id || body.payslipId || body.payslip_id);
        return out;
      }

      // Some backends return [ { id: ... } ] or [{ data: ... }]
      if (Array.isArray(body) && body.length) {
        const first = body[0];
        if (first.id || first.payslip_id) {
          out.payslipId = String(first.id || first.payslip_id);
          return out;
        }
      }

      return out;
    },

    async handleDownload() {
      if (!this.selectedPayrollId) {
        alert("Please select a payroll first.");
        return;
      }

      try {
        this.isProcessing = true;

        // 1) Generate payslip
        const genRes = await generatePayslip(this.selectedPayrollId);

        // log full response so we can inspect shape if needed
        console.log("Generate payslip response (axios):", genRes);

        // 2) Extract payslip id or download url
        const info = this.extractPayslipInfo(genRes);
        console.log("Extracted payslip info:", info);

        // If a direct download URL is provided, use it (open in new tab)
        if (info.downloadUrl) {
          // If backend requires auth to hit this URL, prefer using axios to fetch blob.
          // If it's a fully signed URL we can open it directly:
          try {
            window.open(info.downloadUrl, "_blank");
            return;
          } finally {
            this.isProcessing = false;
          }
        }

        if (!info.payslipId) {
          // show alert and instruct to check console
          console.warn("Could not find payslip id in generatePayslip response:", genRes);
          alert("Payslip ID not found in response. Please check the browser console (Generate payslip response) and paste it here so I can map the correct field.");
          return;
        }

        // 3) Download payslip blob using existing service
        const blobRes = await downloadPayslip(info.payslipId);
        // blobRes is axios response; blob is in blobRes.data
        const blob = blobRes.data;
        const url = window.URL.createObjectURL(new Blob([blob]));
        const a = document.createElement("a");
        a.href = url;
        // set filename using payroll id and date if available
        const payroll = this.payrolls.find(p => String(p["Payroll ID"]) === String(this.selectedPayrollId));
        const datePart = payroll ? (payroll["Pay Date"] || "") : "";
        const fileName = `payslip-${this.selectedPayrollId}${datePart ? '-' + datePart : ''}.pdf`;
        a.setAttribute("download", fileName);
        document.body.appendChild(a);
        a.click();
        a.remove();
      } catch (err) {
        console.error("Error while generating/downloading payslip:", err.response || err);
        alert("Could not download payslip. See console for details.");
      } finally {
        this.isProcessing = false;
      }
    }
  }
};
</script>
<style scoped>
.payslip-download {
  padding: 24px 32px;
  background: #f9f5ff;
  border-radius: 12px;
  width: 100%;        /* Make it full width */
  box-shadow: 0 6px 15px rgba(123, 44, 191, 0.15);
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  color: #3e1a6a;
  box-sizing: border-box; /* Ensure padding is included in width */
  margin-top: 20px; /* Optional: add some spacing on top */
}
h3 {
  font-weight: 700;
  font-size: 1.8rem;
  margin-bottom: 20px;
  color: #7b2cbf;
  text-align: center;
  text-transform: uppercase;
  letter-spacing: 1.2px;
}

select {
  margin-top: 8px;
  width: 100%;
  padding: 12px 14px;
  font-size: 1rem;
  border-radius: 8px;
  border: 2px solid #7b2cbf;
  background: #fff;
  transition: border-color 0.3s ease;
  outline-offset: 2px;
  cursor: pointer;
}
select:focus {
  border-color: #9d4edd;
  box-shadow: 0 0 6px #9d4edd88;
}

label {
  font-weight: 600;
  color: #6a1b9a;
}

.actions {
  margin-top: 20px;
  text-align: center;
}

button.btn {
  padding: 12px 28px;
  background: #7b2cbf;
  color: #fff;
  border: none;
  border-radius: 10px;
  font-weight: 700;
  font-size: 1.1rem;
  letter-spacing: 0.03em;
  cursor: pointer;
  box-shadow: 0 6px 12px rgba(123, 44, 191, 0.4);
  transition: background-color 0.3s ease, box-shadow 0.3s ease;
  min-width: 180px;
}
button.btn:hover:not(:disabled) {
  background: #9d4edd;
  box-shadow: 0 8px 18px rgba(157, 78, 221, 0.6);
}
button.btn:disabled {
  background: #c9b8e9;
  cursor: not-allowed;
  box-shadow: none;
}

.loading,
.no-data {
  color: #9d7ad6;
  font-style: italic;
  font-size: 1rem;
  text-align: center;
  margin-top: 20px;
}
</style>
