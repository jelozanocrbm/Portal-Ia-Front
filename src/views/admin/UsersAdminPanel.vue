<template>
  <div>
    <h1>Gestión de usuarios</h1>
    <p class="muted">
      Los usuarios son administradores del portal. Al crear uno, Cognito le envía por correo una clave temporal
      que deberá cambiar en su primer ingreso.
    </p>
    <NotificationBanner ref="banner" />

    <form class="card editor" @submit.prevent="invite">
      <h2>Nuevo administrador</h2>
      <div class="form-group">
        <label for="username">Usuario</label>
        <input id="username" v-model.trim="draft.username" type="text" maxlength="64" autocomplete="off"
               placeholder="nombre.apellido" />
      </div>
      <div class="form-group">
        <label for="email">Correo</label>
        <input id="email" v-model.trim="draft.email" type="email" maxlength="254" autocomplete="off" />
      </div>
      <div class="actions">
        <button class="btn" type="submit" :disabled="saving">{{ saving ? "Creando..." : "Crear e invitar" }}</button>
      </div>
    </form>

    <LoadingSpinner v-if="loading" />
    <table v-else class="list">
      <thead>
        <tr><th>Usuario</th><th>Correo</th><th>Estado</th><th>Creado</th><th>Acciones</th></tr>
      </thead>
      <tbody>
        <tr v-for="u in users" :key="u.username">
          <td>{{ u.username }} <span v-if="isMe(u)" class="badge">usted</span></td>
          <td>{{ u.email }}</td>
          <td>{{ statusLabel(u) }}</td>
          <td>{{ formatDate(u.createdAt) }}</td>
          <td class="row-actions">
            <button v-if="u.status === 'FORCE_CHANGE_PASSWORD'" class="link" @click="resend(u)">Reenviar invitación</button>
            <button v-if="!isMe(u)" class="link" @click="toggle(u)">{{ u.enabled ? "Deshabilitar" : "Habilitar" }}</button>
            <button v-if="!isMe(u)" class="link danger" @click="remove(u)">Eliminar</button>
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
import { userAdminService } from "@/services/AdminServices";
import { authService } from "@/services/AuthService";

const users = ref([]);
const loading = ref(false);
const saving = ref(false);
const banner = ref(null);
const draft = reactive({ username: "", email: "" });
const me = authService.getUsername();

const isMe = (u) => u.username === me;
const formatDate = (iso) => (iso ? new Date(iso).toLocaleDateString("es-CO") : "");

function statusLabel(u) {
  if (!u.enabled) return "Deshabilitado";
  if (u.status === "FORCE_CHANGE_PASSWORD") return "Pendiente de primer ingreso";
  return "Activo";
}

/** Los errores de la API llegan como "HTTP 400: {"error":"..."}"; se muestra solo el mensaje. */
function messageOf(e) {
  const m = /\{.*\}/.exec(e.message || "");
  try { return m ? JSON.parse(m[0]).error || e.message : e.message; } catch { return e.message; }
}

async function load() {
  loading.value = true;
  try {
    users.value = await userAdminService.list();
  } catch (e) {
    banner.value.show(`Error cargando usuarios: ${messageOf(e)}`, "error");
  } finally {
    loading.value = false;
  }
}

async function run(action, okMessage, errorPrefix) {
  try {
    await action();
    banner.value.show(okMessage, "success");
    await load();
  } catch (e) {
    banner.value.show(`${errorPrefix}: ${messageOf(e)}`, "error");
  } finally {
    banner.value.autoHide();
  }
}

async function invite() {
  if (!draft.username || !draft.email) {
    banner.value.show("Complete usuario y correo.", "warning");
    return;
  }
  saving.value = true;
  await run(async () => {
    await userAdminService.create({ username: draft.username, email: draft.email });
    draft.username = "";
    draft.email = "";
  }, "Usuario creado. Se envió la invitación por correo.", "No se pudo crear");
  saving.value = false;
}

const resend = (u) => run(() => userAdminService.resend(u.username), `Invitación reenviada a ${u.email}.`, "No se pudo reenviar");

function toggle(u) {
  const verb = u.enabled ? "deshabilitar" : "habilitar";
  if (!confirm(`¿Desea ${verb} a "${u.username}"?`)) return;
  return run(() => userAdminService.setEnabled(u.username, !u.enabled), `Usuario ${u.enabled ? "deshabilitado" : "habilitado"}.`, "No se pudo actualizar");
}

function remove(u) {
  if (!confirm(`¿Eliminar definitivamente a "${u.username}"? Esta acción no se puede deshacer.`)) return;
  return run(() => userAdminService.remove(u.username), "Usuario eliminado.", "No se pudo eliminar");
}

onMounted(load);
</script>

<style scoped>
h1 { color: var(--coeia-primary); }
.muted { color: var(--coeia-muted); }
.editor { margin-bottom: 1.5rem; }
.actions { display: flex; gap: 0.6rem; }
.list { width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--coeia-radius); overflow: hidden; box-shadow: var(--coeia-shadow); }
.list th, .list td { text-align: left; padding: 0.7rem; border-bottom: 1px solid #eef1f6; }
.list th { background: #eef2fb; color: var(--coeia-primary); }
.row-actions { display: flex; gap: 0.8rem; flex-wrap: wrap; }
.link { background: none; border: none; color: var(--coeia-primary); cursor: pointer; text-decoration: underline; }
.link.danger { color: var(--coeia-error); }
.badge { background: #eef2fb; color: var(--coeia-primary); border-radius: 999px; padding: 0 0.5rem; font-size: 0.75rem; margin-left: 0.3rem; }
</style>
