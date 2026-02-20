<template>
  <div>
    <TopNavigationPanel />

    <div>
      <router-view />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import TopNavigationPanel from '../ui/navigation_panel/TopNavigationPanel.vue'

onMounted(() => {
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    document.documentElement.setAttribute('data-theme', savedTheme)
  }
})
</script>

<style></style>
