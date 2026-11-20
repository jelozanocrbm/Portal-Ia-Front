<template>
  <div class="login-wrap">
    <form class="card login-card" @submit.prevent="onSubmit">
      <RedebanLogo variant="color" :size="28" class="login-logo" />
      <h1>Portal de Gobierno de IA</h1>
      <p class="muted">Ingrese con su usuario de Redeban.</p>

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
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import NotificationBanner from "@/components/shared/NotificationBanner.vue";
import RedebanLogo from "@/components/shared/RedebanLogo.vue";
import { authService } from "@/services/AuthService";

const router = useRouter();
const route = useRoute();
const username = ref("");
const password = ref("");
const loading = ref(false);
const banner = ref(null);

function handleAuthError(error) {
  const map = {
    NotAuthorizedException: "Usuario o contraseña incorrectos.",
    UserNotFoundException: "El usuario no existe.",
    PasswordResetRequiredException: "Debe restablecer su contraseña."
  };
  return map[error.code] || "No se pudo iniciar sesión. Intente de nuevo.";
}

async function onSubmit() {
  if (!username.value || !password.value) {
    banner.value.show("Ingrese usuario y contraseña.", "warning");
    return;
  }
  loading.value = true;
  try {
    await authService.login(username.value, password.value);
    router.push(route.query.redirect || { name: "home" });
  } catch (e) {
    banner.value.show(handleAuthError(e), "error");
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-wrap { display: flex; justify-content: center; padding: 4rem 1rem; }
.login-card { max-width: 420px; width: 100%; }
.login-logo { display: block; margin-bottom: 0.5rem; }
.login-card h1 { color: var(--rbn-azul); margin-top: 0; }
.muted { color: var(--coeia-muted); }
</style>
