<template>
  <div>
    <h1>Solicitudes recibidas</h1>
    <NotificationBanner ref="banner" />

    <div class="filters">
      <label>Filtrar por tipo:</label>
      <select v-model="type" @change="reload">
        <option value="">Todas</option>
        <option value="business">Caso de negocio</option>
        <option value="technical">Iniciativa técnica</option>
      </select>
    </div>

    <LoadingSpinner v-if="loading" />
    <table v-else class="list">
      <thead>
        <tr><th>Radicado</th><th>Tipo</th><th>Solicitante</th><th>Fecha</th><th>PDF</th></tr>
      </thead>
      <tbody>
        <tr v-for="s in items" :key="s.submissionId">
          <td>{{ s.submissionId }}</td>
          <td>{{ s.type === "business" ? "Negocio" : "Técnica" }}</td>
          <td>{{ s.requesterName }}</td>
          <td>{{ formatDate(s.createdAt) }}</td>
          <td><button class="link" @click="download(s.submissionId)">Descargar</button></td>
        </tr>
        <tr v-if="items.length === 0"><td colspan="5" class="muted">Sin solicitudes.</td></tr>
      </tbody>
    </table>

    <div class="pager">
      <button class="btn" :disabled="page <= 1" @click="prev">Anterior</button>
      <span>Página {{ page }}</span>
      <button class="btn" :disabled="!hasMore" @click="next">Siguiente</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { submissionAdminService } from "@/services/AdminServices";

const items = ref([]);
const page = ref(1);
const type = ref("");
const hasMore = ref(false);
const pageTokens = ref([undefined]); // token de inicio de cada pagina
const nextToken = ref(null);
const loading = ref(false);
const banner = ref(null);

function formatDate(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("es-CO");
}

async function load() {
  loading.value = true;
  try {
    const res = await submissionAdminService.list(pageTokens.value[page.value - 1], type.value || undefined);
    items.value = res.items ?? [];
    nextToken.value = res.nextToken ?? null;
    hasMore.value = !!res.nextToken;
  } catch (e) {
    banner.value.show(`Error cargando solicitudes: ${e.message}`, "error");
  } finally {
    loading.value = false;
  }
}

function reload() { page.value = 1; pageTokens.value = [undefined]; load(); }
function next() { pageTokens.value[page.value] = nextToken.value; page.value += 1; load(); }
function prev() { if (page.value > 1) { page.value -= 1; load(); } }

async function download(id) {
  try {
    const url = await submissionAdminService.getDownloadUrl(id);
    window.open(url, "_blank");
  } catch (e) {
    banner.value.show(`No se pudo generar el enlace: ${e.message}`, "error");
  }
}

onMounted(load);
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.filters { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1rem; }
.filters select { padding: 0.5rem; border-radius: 8px; border: 1px solid #cdd3dd; }
.list { width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--coeia-radius); overflow: hidden; box-shadow: var(--coeia-shadow); }
.list th, .list td { text-align: left; padding: 0.7rem; border-bottom: 1px solid #eef1f6; }
.list th { background: #eef2fb; color: var(--coeia-primary); }
.link { background: none; border: none; color: var(--coeia-primary); cursor: pointer; text-decoration: underline; }
.pager { display: flex; align-items: center; gap: 1rem; margin-top: 1rem; }
.muted { color: var(--coeia-muted); }
</style>
