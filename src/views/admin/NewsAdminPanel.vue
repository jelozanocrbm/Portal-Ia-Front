<template>
  <div>
    <h1>Gestión de noticias</h1>
    <NotificationBanner ref="banner" />
    <form class="card editor" @submit.prevent="save">
      <h2>{{ editing ? "Editar noticia" : "Nueva noticia" }}</h2>
      <div class="form-group">
        <label for="title">Título</label>
        <input id="title" v-model.trim="draft.title" type="text" maxlength="200" />
      </div>
      <div class="form-group">
        <label for="summary">Resumen (opcional)</label>
        <input id="summary" v-model.trim="draft.summary" type="text" maxlength="500" />
      </div>
      <div class="form-group">
        <label for="body">Contenido</label>
        <textarea id="body" v-model.trim="draft.body" rows="6" maxlength="20000"></textarea>
      </div>
      <div class="form-group">
        <label for="link">Enlace (opcional, https://...)</label>
        <input id="link" v-model.trim="draft.link" type="url" maxlength="500" />
      </div>
      <div class="actions">
        <button class="btn" type="submit" :disabled="saving">{{ editing ? "Actualizar" : "Publicar" }}</button>
        <button v-if="editing" class="btn ghost" type="button" @click="resetDraft">Cancelar</button>
      </div>
    </form>
    <LoadingSpinner v-if="loading" />
    <table v-else class="list">
      <thead>
        <tr><th>Fecha</th><th>Título</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        <tr v-for="n in items" :key="n.id">
          <td>{{ new Date(n.publishedAt).toLocaleDateString("es-CO") }}</td>
          <td>{{ n.title }}</td>
          <td class="row-actions">
            <button class="link" @click="openEdit(n)">Editar</button>
            <button class="link danger" @click="remove(n)">Eliminar</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import LoadingSpinner from "@/components/shared/LoadingSpinner.vue";
import { newsService } from "@/services/NewsService";
import { newsAdminService } from "@/services/AdminServices";

const items = ref([]);
const loading = ref(false);
const saving = ref(false);
const editing = ref(false);
const banner = ref(null);
const empty = () => ({ id: null, title: "", summary: "", body: "", link: "" });
const draft = reactive(empty());

function resetDraft() {
  Object.assign(draft, empty());
  editing.value = false;
}

async function load() {
  loading.value = true;
  try {
    items.value = await newsService.getAll();
  } catch (e) {
    banner.value.show(`Error cargando noticias: ${e.message}`, "error");
  } finally {
    loading.value = false;
  }
}

function openEdit(n) {
  Object.assign(draft, empty(), n);
  editing.value = true;
}

async function save() {
  if (!draft.title || !draft.body) {
    banner.value.show("Título y contenido son obligatorios.", "warning");
    return;
  }
  const payload = { title: draft.title, summary: draft.summary, body: draft.body, link: draft.link };
  saving.value = true;
  try {
    if (editing.value) {
      await newsAdminService.update(draft.id, payload);
      banner.value.show("Noticia actualizada.", "success");
    } else {
      await newsAdminService.create(payload);
      banner.value.show("Noticia publicada.", "success");
    }
    resetDraft();
    await load();
  } catch (e) {
    banner.value.show(`No se pudo guardar: ${e.message}`, "error");
  } finally {
    saving.value = false;
    banner.value.autoHide();
  }
}

async function remove(n) {
  if (!confirm(`¿Eliminar la noticia "${n.title}"?`)) return;
  try {
    await newsAdminService.delete(n.id);
    banner.value.show("Noticia eliminada.", "success");
    await load();
  } catch (e) {
    banner.value.show(`No se pudo eliminar: ${e.message}`, "error");
  } finally {
    banner.value.autoHide();
  }
}

onMounted(load);
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.editor { margin-bottom: 1.5rem; }
.actions { display: flex; gap: 0.6rem; }
.btn.ghost { background: #fff; color: var(--coeia-primary); border: 1px solid var(--coeia-primary); }
.list { width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--coeia-radius); overflow: hidden; box-shadow: var(--coeia-shadow); }
.list th, .list td { text-align: left; padding: 0.7rem; border-bottom: 1px solid #eef1f6; }
.list th { background: #eef2fb; color: var(--coeia-primary); }
.row-actions { display: flex; gap: 0.8rem; }
.link { background: none; border: none; color: var(--coeia-primary); cursor: pointer; text-decoration: underline; }
.link.danger { color: var(--coeia-error); }
</style>
