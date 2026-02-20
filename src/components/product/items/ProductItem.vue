<template>
  <div class="product-card">
    <div class="image-wrapper">
      <img :src="product.image" alt="product" />
    </div>

    <div class="product-content">
      <h3 class="product-title">{{ product.name }}</h3>
      <h4 class="product-title">{{ `$ ${product.price}` }}</h4>
      <p class="product-description">{{ product.description }}</p>
      <p class="product-description">{{ product.dateAt ? new Date(product.dateAt).toLocaleString() : 'No date' }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '../model_ui/Product'

defineProps<{
  product: Product
}>()
</script>

<style scoped>
.product-card {
  width: 230px;
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;

  /* match dark/glass app background */
  background: rgba(17, 24, 39, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(12px);

  transition:
    transform 140ms ease,
    box-shadow 160ms ease,
    border-color 160ms ease,
    background 160ms ease;
}

.product-card:hover {
  transform: translateY(-6px);
  border-color: rgba(59, 130, 246, 0.35);
  box-shadow: 0 26px 70px rgba(0, 0, 0, 0.45);
  background: rgba(17, 24, 39, 0.72);
}

/* Top image area */
.image-wrapper {
  position: relative;
  width: 100%;
  height: 165px;
  overflow: hidden;

  background:
    radial-gradient(700px 240px at 20% 10%, rgba(59, 130, 246, 0.22), transparent 60%),
    radial-gradient(600px 220px at 90% 80%, rgba(124, 58, 237, 0.16), transparent 55%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.04), rgba(255, 255, 255, 0.02));
}

.image-wrapper::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 58%, rgba(0, 0, 0, 0.35));
  pointer-events: none;
}

.image-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 14px;

  transform: scale(1);
  transition:
    transform 180ms ease,
    filter 180ms ease;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.35));
}

.product-card:hover .image-wrapper img {
  transform: scale(1.04);
}

/* Content */
.product-content {
  padding: 14px 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-title {
  margin: 0;
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 0.2px;
  color: rgba(255, 255, 255, 0.92);

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-description {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: rgba(255, 255, 255, 0.65);

  /* clamp 2 lines */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Light theme support */
:global([data-theme='light']) .product-card {
  background: rgba(255, 255, 255, 0.78);
  border-color: rgba(15, 23, 42, 0.1);
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.12);
}

:global([data-theme='light']) .product-card:hover {
  background: rgba(255, 255, 255, 0.86);
  border-color: rgba(59, 130, 246, 0.3);
  box-shadow: 0 22px 52px rgba(0, 0, 0, 0.16);
}

:global([data-theme='light']) .product-title {
  color: rgba(15, 23, 42, 0.92);
}

:global([data-theme='light']) .product-description {
  color: rgba(15, 23, 42, 0.62);
}

:global([data-theme='light']) .image-wrapper::after {
  background: linear-gradient(180deg, transparent 65%, rgba(0, 0, 0, 0.08));
}
</style>
