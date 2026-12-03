<template>
  <div class="admin-shell">
    <aside class="sidebar">
      <RedebanLogo variant="white" :size="22" class="sidebar-logo" />
      <p class="sidebar-sub">Panel de Gobierno de IA</p>
      <nav>
        <router-link :to="{ name: 'admin-faqs' }">Gestión de FAQs</router-link>
        <router-link :to="{ name: 'admin-news' }">Noticias</router-link>
        <router-link :to="{ name: 'admin-users' }">Usuarios</router-link>
        <router-link :to="{ name: 'admin-submissions' }">Solicitudes</router-link>
      </nav>
      <button class="btn logout" @click="logout">Cerrar sesión</button>
    </aside>
    <section class="admin-content">
      <router-view />
    </section>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { authService } from "@/services/AuthService";
import RedebanLogo from "@/components/shared/RedebanLogo.vue";

const router = useRouter();

async function logout() {
  await authService.logout();
  router.push({ name: "home" });
}
</script>

<style scoped>
.admin-shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; }
.sidebar { background: var(--rbn-azul); color: #fff; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
.sidebar-logo { margin-bottom: 0.25rem; }
.sidebar-sub { margin: 0; font-size: 0.85rem; color: #b9c8ff; }
.sidebar nav { display: flex; flex-direction: column; gap: 0.6rem; }
.sidebar a { color: #dbe4ff; text-decoration: none; padding: 0.5rem 0.6rem; border-radius: 8px; font-weight: 600; }
.sidebar a:hover { background: rgba(255,255,255,0.08); }
.sidebar a.router-link-active { background: rgba(255,255,255,0.15); color: #fff; border-left: 3px solid var(--rbn-naranja); }
.logout { margin-top: auto; background: var(--rbn-naranja); }
.logout:hover { background: #d35f10; }
.admin-content { padding: 1.5rem; background: var(--coeia-bg); }
@media (max-width: 720px) { .admin-shell { grid-template-columns: 1fr; } }
</style>