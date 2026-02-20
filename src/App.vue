<template>
  <router-view />
</template>

<script setup lang="ts"></script>

<style>
:root {
  --card-bg: rgb(156, 156, 156);
  --bg-color:
    radial-gradient(1200px 600px at 20% 10%, rgb(255, 255, 255), transparent 60%),
    radial-gradient(900px 500px at 90% 80%, rgb(255, 255, 255), transparent 55%),
    linear-gradient(135deg, #0b1220 0%, #090a0f 100%);
  --text-color: #111;
}

[data-theme='dark'] {
  --card-bg: #1f1f1f;
  --bg-color:
    radial-gradient(1200px 600px at 20% 10%, rgba(59, 130, 246, 0.35), transparent 60%),
    radial-gradient(900px 500px at 90% 80%, rgba(168, 85, 247, 0.3), transparent 55%),
    linear-gradient(135deg, #0b1220 0%, #090a0f 100%);
  --text-color: #f5f5f5;
}

html, body, #app {
  height: 100%;
}

body {
  background: var(--bg-color);
  color: var(--text-color);
  margin: 0px;
  padding: 0px;
  box-sizing: border-box;
}
</style>
