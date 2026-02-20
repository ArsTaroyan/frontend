import api from '../api/auth_api'

type ProductFilterParams = {
  name?: string | null
  minPrice?: number | null
  maxPrice?: number | null
  startDate?: string | Date | null
  endDate?: string | Date | null
}

function normalizeParams(filters: ProductFilterParams) {
  const raw: Record<string, any> = {
    name: filters.name?.trim?.() ?? filters.name,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    startDate:
      filters.startDate instanceof Date
        ? filters.startDate.toISOString()
        : filters.startDate,
    endDate:
      filters.endDate instanceof Date ? filters.endDate.toISOString() : filters.endDate,
  }

  const params: Record<string, any> = {}
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined || v === null) continue
    if (typeof v === 'string' && (v.trim() === '' || v.trim().toLowerCase() === 'null')) continue
    params[k] = v
  }

  return params
}

async function getAllProducts() {
  try {
    const response = await api.get('/products/all')
    return response.data
  } catch (e) {
    console.error(e)
  }
}

async function getFilteredProducts(filters: ProductFilterParams) {
  try {
    const params = normalizeParams(filters)
    const response = await api.get('/products/filter', { params })
    return response.data
  } catch (e) {
    console.error(e)
  }
}

export default {
  getAllProducts,
  getFilteredProducts,
}