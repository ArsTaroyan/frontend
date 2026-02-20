<template>
  <nav class="top-nav">
    <router-link to="/home/products" class="nav-item" active-class="active"> Products </router-link>

    <router-link to="/home/chat" class="nav-item" active-class="active"> Chat </router-link>

    <router-link to="/home/settings" class="nav-item" active-class="active"> Settings </router-link>
  </nav>
</template>

<script setup></script>

<style scoped>
.top-nav {
  display: flex;
  gap: 30px;
  padding: 15px 30px;
  background: #1f2937;
}

.nav-item {
  color: #cbd5e1;
  text-decoration: none;
  font-weight: 500;
  transition: 0.2s;
}

.nav-item:hover {
  color: white;
}

.active {
  color: white;
  border-bottom: 2px solid #3b82f6;
}
</style>
