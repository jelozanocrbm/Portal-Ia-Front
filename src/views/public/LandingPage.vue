<template>
  <div class="container">
    <section class="hero card">
      <RedebanLogo variant="color" :size="34" class="hero-logo" />
      <h1>Gobierno de IA en Redeban</h1>
      <p class="lead">
        Este portal centraliza las solicitudes, los agentes aprobados y las preguntas
        frecuentes sobre el uso responsable de la Inteligencia Artificial en Redeban.
      </p>
    </section>

    <section class="info-grid">
      <div class="card">
        <h2>Centro de Excelencia de IA</h2>
        <p>
          El Centro de Excelencia (CoE) de Redeban gobierna la adopción de IA:
          define políticas, aprueba herramientas y acompaña a las áreas en su uso seguro.
        </p>
      </div>
      <div class="card">
        <h2>Comité Técnico de IA</h2>
        <p>
          El Comité Técnico de Redeban evalúa las iniciativas de plataformas y tecnologías de IA,
          garantizando que cumplan los lineamientos de seguridad y gobierno de datos.
        </p>
      </div>
    </section>

    <section class="cards">
      <button class="nav-card" @click="go('/solicitud-negocio')">
        <h3>Caso de uso</h3>
        <p>Registra un caso de uso de IA desde la perspectiva de negocio en Redeban.</p>
      </button>
      <button class="nav-card" @click="go('/solicitud-tecnica')">
        <h3>Iniciativa técnica</h3>
        <p>Solicita plataformas o tecnologías de IA para tu equipo en Redeban.</p>
      </button>
      <button v-if="authService.can(SECTIONS.FAQS)" class="nav-card" @click="go('/faqs')">
        <h3>Preguntas frecuentes</h3>
        <p>Consulta cuándo y cómo se puede usar IA en Redeban.</p>
      </button>
    </section>
  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import RedebanLogo from "@/components/shared/RedebanLogo.vue";
import { authService } from "@/services/AuthService";
import { SECTIONS } from "@/services/permissions";
const router = useRouter();
function go(route) { router.push(route); }
</script>

<style scoped>
.hero { margin-top: 1.5rem; text-align: center; }
.hero-logo { margin-bottom: 0.75rem; }
.hero h1 { color: var(--rbn-azul); margin-bottom: 0.5rem; }
.lead { font-size: 1.15rem; color: var(--coeia-muted); max-width: 720px; margin: 0 auto; }
.info-grid, .cards { display: grid; gap: 1.2rem; margin-top: 1.5rem; }
.info-grid { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
.cards { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.info-grid h2 { color: var(--rbn-azul); margin-top: 0; }
.nav-card { text-align: left; background: #fff; border: 1px solid #e1e6f0; border-radius: var(--coeia-radius); padding: 1.3rem; cursor: pointer; box-shadow: var(--coeia-shadow); }
.nav-card:hover { border-color: var(--rbn-azul); }
.nav-card h3 { color: var(--rbn-azul); margin-top: 0; }
</style>