<template>
  <transition name="fade">
    <div v-if="visible" :class="['banner', type]" role="status" aria-live="polite">
      <span>{{ message }}</span>
      <button class="close" @click="dismiss" aria-label="Cerrar">&times;</button>
    </div>
  </transition>
</template>

<script setup>
import { ref } from "vue";

const visible = ref(false);
const message = ref("");
const type = ref("success");
let timer = null;

function show(msg, kind = "success") {
  message.value = msg;
  type.value = kind;
  visible.value = true;
}
function dismiss() {
  visible.value = false;
  if (timer) clearTimeout(timer);
}
function autoHide(delayMs = 4000) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(dismiss, delayMs);
}

defineExpose({ show, dismiss, autoHide });
</script>

<style scoped>
.banner { padding: 0.9rem 1.2rem; border-radius: 8px; margin: 1rem 0; display: flex; justify-content: space-between; align-items: center; color: #fff; }
.banner.success { background: var(--coeia-success); }
.banner.error { background: var(--coeia-error); }
.banner.warning { background: var(--coeia-warning); }
.close { background: transparent; border: none; color: #fff; font-size: 1.3rem; cursor: pointer; }
.fade-enter-active, .fade-leave-active { transition: opacity 0.25s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
