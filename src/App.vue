<template>
  <div id="rbn-app">
    <header class="app-header">
      <div class="container header-inner">
        <router-link to="/" class="brand" aria-label="Redeban - Inicio">
          <RedebanLogo variant="color" :size="26" />
        </router-link>
        <nav class="nav">
          <router-link v-for="l in links" :key="l.to" :to="l.to">{{ l.label }}</router-link>
          <button v-if="logged" class="nav-logout" @click="logout">Cerrar sesión</button>
          <router-link v-else to="/login">Acceso administradores</router-link>
        </nav>
      </div>
      <div class="header-stripe"></div>
    </header>

    <main>
      <router-view />
    </main>

    <footer class="app-footer">
      <div class="container footer-inner">
        <RedebanLogo variant="white" :size="22" />
        <p>
          Portal de Gobierno de IA de Redeban. Uso interno. El uso de IA debe seguir
          las políticas de gobierno de Redeban vigentes.
        </p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import RedebanLogo from "@/components/shared/RedebanLogo.vue";
import { authService } from "@/services/AuthService";
import { SECTIONS } from "@/services/permissions";

const route = useRoute();
const router = useRouter();

const ALL_LINKS = [
  { to: "/", label: "Inicio", section: SECTIONS.HOME },
  { to: "/solicitud-negocio", label: "Caso de uso", section: SECTIONS.FORMS },
  { to: "/solicitud-tecnica", label: "Iniciativa técnica", section: SECTIONS.FORMS },
  { to: "/noticias", label: "Noticias", section: SECTIONS.NEWS },
  { to: "/faqs", label: "Preguntas frecuentes", section: SECTIONS.FAQS },
  { to: "/agentes", label: "Agentes aprobados", section: SECTIONS.WHITELIST },
  { to: "/admin", label: "Administración", section: SECTIONS.ADMIN }
];

// Dependen de route.fullPath para recalcularse tras login/logout.
const links = computed(() => {
  void route.fullPath;
  return ALL_LINKS.filter((l) => authService.can(l.section));
});
const logged = computed(() => {
  void route.fullPath;
  return authService.isAuthenticated();
});

async function logout() {
  await authService.logout();
  router.push({ name: "home" });
}
</script>

<style scoped>
.app-header { background: #fff; box-shadow: 0 1px 6px rgba(0,51,161,0.06); }
.header-inner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.75rem; padding-top: 0.9rem; padding-bottom: 0.9rem; }
.header-stripe { height: 4px; background: var(--rbn-azul); }
.brand { text-decoration: none; }
.nav { display: flex; gap: 1.2rem; flex-wrap: wrap; }
.nav a { color: var(--rbn-azul); text-decoration: none; font-weight: 600; }
.nav-logout { background: none; border: 0; color: var(--rbn-naranja); font-weight: 600; cursor: pointer; }
.nav a:hover { color: var(--rbn-azul-sec); }
.nav a.router-link-active { border-bottom: 2px solid var(--rbn-naranja); padding-bottom: 2px; }
.app-footer { background: var(--rbn-azul); color: #dbe4ff; margin-top: 3rem; padding: 1.5rem 0; font-size: 0.9rem; }
.footer-inner { display: flex; flex-direction: column; gap: 0.6rem; }
main { min-height: 60vh; }
</style>