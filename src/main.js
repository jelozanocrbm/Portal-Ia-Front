import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router";
import { loadConfig } from "./config";
import "./assets/styles.css";

// La configuracion (API, Cognito) se lee de /config.json ANTES de montar la app:
// el router ya consulta la sesion en la primera navegacion.
loadConfig().then(() => {
  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  app.mount("#app");
});
