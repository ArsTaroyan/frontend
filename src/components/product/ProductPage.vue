<template>
  <div class="products-page">
    <!-- TOP BAR -->
    <div class="topbar">
      <h2 class="title">Products</h2>

      <div ref="filterRoot" class="filter-wrap">
        <button class="filter-btn" @click="toggleFilter" aria-label="Filter">
          <!-- icon -->
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 6h16M7 12h10M10 18h4"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
            />
          </svg>
        </button>

        <transition name="fade">
          <div v-if="filterOpen" class="popover" @click.stop>
            <div class="popover-header">
              <div class="popover-title">Filters</div>
              <button class="close-btn" @click="filterOpen = false" aria-label="Close">✕</button>
            </div>

            <!-- Name -->
            <div class="section">
              <div class="section-title">Product name</div>
              <input
                v-model="fName"
                class="text-input"
                type="text"
                placeholder="Enter product name"
              />
            </div>

            <!-- Price -->
            <div class="section">
              <div class="section-title">Price</div>

              <div
                class="range-wrap"
                :style="{ '--a': priceMinPct + '%', '--b': priceMaxPct + '%' }"
              >
                <div class="range-track"></div>
                <div class="range-fill"></div>

                <input
                  class="range range-min"
                  type="range"
                  :min="PRICE_MIN"
                  :max="PRICE_MAX"
                  :step="1"
                  v-model.number="fMinPrice"
                  @input="clampPrice"
                />
                <input
                  class="range range-max"
                  type="range"
                  :min="PRICE_MIN"
                  :max="PRICE_MAX"
                  :step="1"
                  v-model.number="fMaxPrice"
                  @input="clampPrice"
                />
              </div>

              <div class="chips">
                <div class="chip">
                  Min: <b>{{ fMinPrice }}</b>
                </div>
                <div class="chip">
                  Max: <b>{{ fMaxPrice }}</b>
                </div>
              </div>
            </div>

            <!-- Date -->
            <div class="section">
              <div class="section-title">Date</div>

              <div class="range-wrap" :style="{ '--a': dateMinPct + '%', '--b': dateMaxPct + '%' }">
                <div class="range-track"></div>
                <div class="range-fill"></div>

                <input
                  class="range range-min"
                  type="range"
                  :min="0"
                  :max="DATE_DAYS_TOTAL"
                  :step="1"
                  v-model.number="fStartDay"
                  @input="clampDate"
                />
                <input
                  class="range range-max"
                  type="range"
                  :min="0"
                  :max="DATE_DAYS_TOTAL"
                  :step="1"
                  v-model.number="fEndDay"
                  @input="clampDate"
                />
              </div>

              <div class="chips">
                <div class="chip">
                  Start: <b>{{ startDateStr }}</b>
                </div>
                <div class="chip">
                  End: <b>{{ endDateStr }}</b>
                </div>
              </div>
            </div>

            <div class="actions">
              <button class="btn ghost" @click="resetFilter" :disabled="loading">Reset</button>
              <button class="btn primary" @click="applyFilter" :disabled="loading">Filter</button>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <div v-if="loading">Loading...</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else class="products-grid">
      <ProductItem v-for="item in products" :key="item.id" :product="item" />
    </div>
  </div>
</template>

<script setup lang="ts">
import product_repository from '@/service/repository/product_repository'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import type { Product } from './model_ui/Product'
import ProductItem from './items/ProductItem.vue'

const products = ref<Product[]>([])
const loading = ref(true)
const error = ref<string | null>(null)

const filterOpen = ref(false)
const filterRoot = ref<HTMLElement | null>(null)

function toggleFilter() {
  filterOpen.value = !filterOpen.value
}

function onDocClick(e: MouseEvent) {
  if (!filterOpen.value) return
  const el = filterRoot.value
  if (!el) return
  if (!el.contains(e.target as Node)) filterOpen.value = false
}

onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

const PRICE_MIN = 10
const PRICE_MAX = 100

const fName = ref('')
const fMinPrice = ref<number>(PRICE_MIN)
const fMaxPrice = ref<number>(PRICE_MAX)

function clampPrice() {
  if (fMinPrice.value > fMaxPrice.value) fMinPrice.value = fMaxPrice.value
}

const DATE_MIN = new Date(Date.UTC(2025, 0, 1))
const DATE_MAX = new Date(Date.UTC(2025, 11, 30))
const MS_DAY = 24 * 60 * 60 * 1000
const DATE_DAYS_TOTAL = Math.round((DATE_MAX.getTime() - DATE_MIN.getTime()) / MS_DAY)

const fStartDay = ref<number>(0)
const fEndDay = ref<number>(DATE_DAYS_TOTAL)

function clampDate() {
  if (fStartDay.value > fEndDay.value) fStartDay.value = fEndDay.value
}

function dayIndexToYMD(idx: number) {
  const d = new Date(DATE_MIN.getTime() + idx * MS_DAY)
  return d.toISOString().slice(0, 10)
}

const startDateStr = computed(() => dayIndexToYMD(fStartDay.value))
const endDateStr = computed(() => dayIndexToYMD(fEndDay.value))

const priceMinPct = computed(() => ((fMinPrice.value - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100)
const priceMaxPct = computed(() => ((fMaxPrice.value - PRICE_MIN) / (PRICE_MAX - PRICE_MIN)) * 100)

const dateMinPct = computed(() => (fStartDay.value / DATE_DAYS_TOTAL) * 100)
const dateMaxPct = computed(() => (fEndDay.value / DATE_DAYS_TOTAL) * 100)

async function loadAll() {
  loading.value = true
  error.value = null
  try {
    const data = await product_repository.getAllProducts()
    products.value = Array.isArray(data) ? data : []
  } catch (e: any) {
    error.value = e?.message || 'Failed to load products'
  } finally {
    loading.value = false
  }
}

async function applyFilter() {
  loading.value = true
  error.value = null
  try {
    const data = await product_repository.getFilteredProducts({
      name: fName.value?.trim() || undefined,
      minPrice: fMinPrice.value,
      maxPrice: fMaxPrice.value,
      startDate: startDateStr.value,
      endDate: endDateStr.value,
    })
    products.value = Array.isArray(data) ? data : []
    filterOpen.value = false
  } catch (e: any) {
    error.value = e?.message || 'Failed to filter products'
  } finally {
    loading.value = false
  }
}

async function resetFilter() {
  fName.value = ''
  fMinPrice.value = PRICE_MIN
  fMaxPrice.value = PRICE_MAX
  fStartDay.value = 0
  fEndDay.value = DATE_DAYS_TOTAL
  filterOpen.value = false
  await loadAll()
}

onMounted(loadAll)
</script>

<style scoped>
.products-page {
  padding: 20px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.filter-wrap {
  position: relative;
}

.filter-btn {
  width: 36px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  background: #111827;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}
.filter-btn:hover {
  background: #263c69;
}

.popover {
  position: absolute;
  right: 0;
  top: 44px;
  width: 360px;
  padding: 14px;
  background: rgba(17, 24, 39, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 14px;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
  backdrop-filter: blur(10px);
  color: #e5e7eb;
  z-index: 20;
}

.popover-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.popover-title {
  font-weight: 600;
  font-size: 14px;
}
.close-btn {
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-size: 14px;
  opacity: 0.7;
}
.close-btn:hover {
  opacity: 1;
}

.section {
  margin-top: 12px;
}
.section-title {
  font-size: 12px;
  color: #6b7280;
  margin-bottom: 8px;
}

.text-input {
  width: 90%;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 12px;
  outline: none;
  background: #152038;
}
.text-input:focus {
  border-color: #111827;
  box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.12);
}

/* контейнер */
.range-wrap {
  position: relative;
  height: 34px;
  --thumb: 18px;
  overflow: visible; /* важно: чтобы круг мог выходить за край */
}

.range-track {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 6px;
  border-radius: 999px;

  /* подсветка между min/max через gradient */
  background: linear-gradient(
    to right,
    rgba(255, 255, 255, 0.18) 0%,
    rgba(255, 255, 255, 0.18) var(--a),
    #ffffff var(--a),
    #ffffff var(--b),
    rgba(255, 255, 255, 0.18) var(--b),
    rgba(255, 255, 255, 0.18) 100%
  );
}

.range-fill {
  position: absolute;
  top: 50%;
  height: 8px;
  transform: translateY(-50%);
  border-radius: 999px;
  background: #000000;
  left: var(--a);
  right: calc(100% - var(--b));
}

.range {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  width: 100%;
  height: 34px;

  margin: 0;
  padding: 0; /* важно */
  background: transparent;

  pointer-events: none;
  -webkit-appearance: none;
  appearance: none;
}

.range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;

  width: var(--thumb);
  height: var(--thumb);
  border-radius: 999px;
  background: #ffffff;
  border: 2px solid rgba(17, 24, 39, 0.9);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  margin-top: calc((6px - var(--thumb)) / 2); /* центрируем thumb по треку */
}

.range::-moz-range-thumb {
  pointer-events: auto;
  width: var(--thumb);
  height: var(--thumb);
  border-radius: 999px;
  background: #ffffff;
  border: 2px solid rgba(17, 24, 39, 0.9);
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

.range-min {
  z-index: 3;
}
.range-max {
  z-index: 2;
}

.chips {
  display: flex;
  gap: 8px;
  margin-top: 10px;
}
.chip {
  flex: 1;
  font-size: 12px;
  color: #111827;
  background: #f3f4f6;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
}

.actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  margin-top: 14px;
}
.btn {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  font-weight: 600;
}
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn.ghost {
  background: #111827;
  color: #fff;
}
.btn.ghost:hover {
  background: #0b1220;
}

.btn.primary {
  background: #111827;
  color: #fff;
}
.btn.primary:hover {
  background: #0b1220;
}

.products-grid {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}
.error {
  color: #dc2626;
}

.fade-enter-active,
.fade-leave-active {
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
