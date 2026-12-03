import { createRouter, createWebHistory } from "vue-router";
import { authService } from "@/services/AuthService";
import { SECTIONS } from "@/services/permissions";

const routes = [
  { path: "/", name: "home", meta: { section: SECTIONS.HOME }, component: () => import("@/views/public/LandingPage.vue") },
  { path: "/solicitud-negocio", name: "business-form", meta: { section: SECTIONS.FORMS }, component: () => import("@/views/public/BusinessUseCaseForm.vue") },
  { path: "/solicitud-tecnica", name: "technical-form", meta: { section: SECTIONS.FORMS }, component: () => import("@/views/public/TechnicalInitiativeForm.vue") },
  { path: "/noticias", name: "news", meta: { section: SECTIONS.NEWS }, component: () => import("@/views/public/NewsPage.vue") },
  { path: "/faqs", name: "faqs", meta: { section: SECTIONS.FAQS }, component: () => import("@/views/public/FAQPage.vue") },
  { path: "/agentes", name: "agents", meta: { section: SECTIONS.WHITELIST }, component: () => import("@/views/public/AgentsCatalogPage.vue") },

  { path: "/login", alias: "/admin/login", name: "admin-login", component: () => import("@/views/admin/AdminLogin.vue") },
  {
    path: "/admin",
    component: () => import("@/views/admin/AdminApp.vue"),
    meta: { requiresAuth: true, section: SECTIONS.ADMIN },
    children: [
      { path: "", redirect: { name: "admin-faqs" } },
      { path: "faqs", name: "admin-faqs", component: () => import("@/views/admin/FAQAdminPanel.vue") },
      { path: "news", name: "admin-news", component: () => import("@/views/admin/NewsAdminPanel.vue") },
      { path: "users", name: "admin-users", component: () => import("@/views/admin/UsersAdminPanel.vue") },
      { path: "submissions", name: "admin-submissions", component: () => import("@/views/admin/SubmissionViewer.vue") }
    ]
  },
  { path: "/:pathMatch(.*)*", redirect: "/" }
];
const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
});

// Guardia: el portal es publico. Solo /admin exige sesion y rol Admin.
router.beforeEach((to) => {
  const logged = authService.isAuthenticated();
  if (to.name === "admin-login") {
    return logged && authService.can(SECTIONS.ADMIN) ? { path: "/admin" } : true;
  }
  if (to.meta.requiresAuth && !logged) {
    return { name: "admin-login", query: { redirect: to.fullPath } };
  }
  if (to.meta.section && !authService.can(to.meta.section)) return { name: "home" };
  return true;
});

export default router;
