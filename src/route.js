import Vue from "vue";
import VueRouter from "vue-router";

// Static imports
import SignupPage from "./assets/pages/signup.vue";
import LoginPage from "./assets/pages/login.vue";
import DashBoardPage from "./assets/pages/dashBoard.vue";
import BlogsPage from "./assets/pages/blogs.vue";
import UsersPage from "./assets/pages/users.vue";
import CreateBlog from "./assets/pages/createblog.vue";
import Employee from "./assets/pages/employee.vue";
import EmployeeList from "./assets/pages/employee/EmployeeList.vue";
import EmployeeForm from "./assets/pages/employee/EmployeeForm.vue";
import EmployeeProfile from "./assets/pages/employee/EmployeeProfile.vue";
import AppPayrollForm from "./assets/pages/payroll/AppPayrollForm.vue";
import AppPayrollList from "./assets/pages/payroll/AppPayrollList.vue";
import AppPayslipDownload from "./assets/pages/payroll/AppPayslipDownload.vue";
import PerformancePage from "./assets/pages/performance-page.vue";
import AppReviewSummary from "./assets/pages/performance/AppReviewSummary.vue";
import AppReviewForm from "./assets/pages/performance/AppReviewForm.vue";
import AppTaskEvaluation from "./assets/pages/performance/AppTaskEvaluation.vue";
import AnnouncementList from "./assets/pages/AnnouncementList.vue";
import CreateAnnouncement from "./assets/pages/CreateAnnouncement.vue";
import Announcement from "./assets/pages/Announcement.vue";

Vue.use(VueRouter);

const routes = [
  { path: "/", redirect: "/signup" },

  { path: "/signup", component: SignupPage },
  { path: "/login", component: LoginPage },

  {
    path: "/dashboard",
    name: "dashboard",
    component: DashBoardPage,
    meta: { requiresAuth: true },
  },

  { path: "/blogs", component: BlogsPage },
  { path: "/createblog", component: CreateBlog },

  { path: "/users", component: UsersPage },

  {
    path: '/employee',
    name: 'Employee',
    component: Employee,
    meta: { requiresAuth: true }
  },
  {
    path: '/employee/list',
    name: 'EmployeeList',
    component: EmployeeList,
    meta: { requiresAuth: true }
  },
  {
    path: "/employee/form",
    component: EmployeeForm,
    meta: { requiresAuth: true }
  },
  {
    path: "/employee/profile",
    component: EmployeeProfile,
    meta: { requiresAuth: true }
  },
  {
    path: "/employee/profile/:id",
    component: EmployeeProfile,
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/employee/deleted',
    name: 'DeletedEmployees',
    component: () => import('@/assets/pages/employee/DeletedEmployees.vue'),
    meta: { requiresAuth: true }
  },
{
  path: '/payroll',
  component: () => import('./assets/pages/payroll.vue'),
  meta: { requiresAuth: true },
  children: [
    {
      path: '',
      redirect: { name: 'PayrollList' }
    },
    {
      path: 'form',
      name: 'PayrollForm',
      component: AppPayrollForm,
      meta: { requiresAuth: true }
    },
    {
      path: 'list',
      name: 'PayrollList',
      component: AppPayrollList,
      meta: { requiresAuth: true }
    },
    {
      path: 'download/:id?',
      name: 'PayrollDownload',
      component: AppPayslipDownload,
      props: true,
      meta: { requiresAuth: true }
    }
  ]
},

    { path: "/performance", component: PerformancePage },
  { path: "/performance/summary", component: AppReviewSummary },
  { path: "/performance/form", component: AppReviewForm },
  { path: "/performance/evaluation", component: AppTaskEvaluation },

  {
    path: "/announcements",
    component: AnnouncementList,
    meta: { requiresAuth: true }
  },
  {
    path: "/create-announcement",
    component: CreateAnnouncement,
    meta: { requiresAuth: true }
  },
  {
    path: "/announcement",
    component: Announcement,
    meta: { requiresAuth: true }
  },
  {
    path: '/attendance',
    name: 'AttendanceReport',
    component: () => import('@/assets/pages/attendanceReport.vue'),
    meta: { requiresAuth: true }
  }
];

const router = new VueRouter({
  mode: "history",
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    } else {
      return { x: 0, y: 0 };
    }
  }
});

router.beforeEach((to, from, next) => {
  const publicPages = ["/login", "/signup"];
  const authRequired = !publicPages.includes(to.path);
  const authUser = JSON.parse(localStorage.getItem("authUser"));

  if (authRequired && !authUser) {
    return next("/login");
  }

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!authUser) {
      return next("/login");
    }
  }

  next();
});

export default router;