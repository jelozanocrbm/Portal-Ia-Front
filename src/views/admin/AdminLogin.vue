<template>
  <div class="login-wrap">
    <form v-if="!changing" class="card login-card" @submit.prevent="onSubmit">
      <RedebanLogo variant="color" :size="28" class="login-logo" />
      <h1>Panel de Gobierno de IA</h1>
      <p class="muted">Acceso exclusivo del equipo CoE de Redeban.</p>
      <NotificationBanner ref="banner" />
      <div class="form-group">
        <label for="username">Usuario</label>
        <input id="username" v-model.trim="username" type="text" autocomplete="username" />
      </div>
      <div class="form-group">
        <label for="password">Contraseña</label>
        <input id="password" v-model="password" type="password" autocomplete="current-password" />
      </div>
      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? "Ingresando..." : "Ingresar" }}
      </button>
    </form>

    <form v-else class="card login-card" @submit.prevent="onChangePassword">
      <RedebanLogo variant="color" :size="28" class="login-logo" />
      <h1>Defina su contraseña</h1>
      <p class="muted">
        Es su primer ingreso. Cambie la clave temporal que recibió por correo por una contraseña propia.
      </p>
      <NotificationBanner ref="banner" />
      <div class="form-group">
        <label for="newPassword">Nueva contraseña</label>
        <input id="newPassword" v-model="newPassword" type="password" autocomplete="new-password" />
      </div>
      <div class="form-group">
        <label for="confirmPassword">Repita la contraseña</label>
        <input id="confirmPassword" v-model="confirmPassword" type="password" autocomplete="new-password" />
      </div>
      <p class="hint">Mínimo 12 caracteres, con mayúscula, minúscula, número y símbolo.</p>
      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? "Guardando..." : "Guardar y entrar" }}
      </button>
      <button class="link" type="button" @click="backToLogin">Cancelar</button>
    </form>
  </div>
</template>

<script setup>
import { ref, nextTick } from "vue";
import { useRouter, useRoute } from "vue-router";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import RedebanLogo from "@/components/shared/RedebanLogo.vue";
import { authService } from "@/services/AuthService";
import { passwordProblems } from "@/utils/passwordPolicy";

const router = useRouter();
const route = useRoute();
const username = ref("");
const password = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const changing = ref(false);
const loading = ref(false);
const banner = ref(null);

function handleAuthError(error) {
  const map = {
    NotAuthorizedException: "Usuario o contraseña incorrectos.",
    UserNotFoundException: "Usuario o contraseña incorrectos.",
    PasswordResetRequiredException: "Debe restablecer su contraseña con un administrador.",
    InvalidPasswordException: "La contraseña no cumple la política de seguridad.",
    LimitExceededException: "Demasiados intentos. Espere unos minutos e intente de nuevo.",
    TooManyRequestsException: "Demasiados intentos. Espere unos minutos e intente de nuevo."
  };
  return map[error.code] || map[error.name] || "No se pudo iniciar sesión. Intente de nuevo.";
}

function goToPanel() {
  router.push(route.query.redirect || "/admin");
}

async function onSubmit() {
  if (!username.value || !password.value) {
    banner.value.show("Ingrese usuario y contraseña.", "warning");
    return;
  }
  loading.value = true;
  try {
    const result = await authService.login(username.value, password.value);
    if (result.newPasswordRequired) {
      password.value = "";
      changing.value = true;
      await nextTick();
      return;
    }
    goToPanel();
  } catch (e) {
    banner.value.show(handleAuthError(e), "error");
  } finally {
    loading.value = false;
  }
}

async function onChangePassword() {
  const problems = passwordProblems(newPassword.value);
  if (problems.length) {
    banner.value.show(`La contraseña necesita: ${problems.join(", ")}.`, "warning");
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    banner.value.show("Las contraseñas no coinciden.", "warning");
    return;
  }
  loading.value = true;
  try {
    await authService.completeNewPassword(newPassword.value);
    goToPanel();
  } catch (e) {
    banner.value.show(handleAuthError(e), "error");
  } finally {
    loading.value = false;
  }
}

function backToLogin() {
  authService.cancelNewPassword();
  newPassword.value = "";
  confirmPassword.value = "";
  changing.value = false;
}
</script>

<style scoped>
.login-wrap { display: flex; justify-content: center; padding: 4rem 1rem; }
.login-card { max-width: 420px; width: 100%; }
.login-logo { display: block; margin-bottom: 0.5rem; }
.login-card h1 { color: var(--rbn-azul); margin-top: 0; }
.muted { color: var(--coeia-muted); }
.hint { font-size: 0.85rem; color: var(--coeia-muted); }
.link { background: none; border: none; color: var(--coeia-primary); cursor: pointer; text-decoration: underline; margin-top: 0.6rem; }
</style>
