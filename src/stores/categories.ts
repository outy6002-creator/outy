import { ref } from 'vue'
import { loadStoredValue, persistStoredValue } from './persistence'

export type Category = {
  name: string
  count: number
  sales: string
  color: string
  initials: string
}

const initialCategories: Category[] = [
  { name: 'Electronics', count: 86, sales: '$18,420', color: '#7c6cf2', initials: 'EL' },
  { name: 'Furniture', count: 64, sales: '$12,860', color: '#ef9b62', initials: 'FU' },
  { name: 'Accessories', count: 92, sales: '$9,740', color: '#54b6a5', initials: 'AC' },
  { name: 'Clothing', count: 48, sales: '$7,320', color: '#e66d8d', initials: 'CL' },
  { name: 'Home & Living', count: 36, sales: '$6,180', color: '#5da4dc', initials: 'HO' },
  { name: 'Sports', count: 28, sales: '$4,760', color: '#9aac5b', initials: 'SP' },
]

function isCategory(value: unknown): value is Category {
  if (typeof value !== 'object' || value === null) return false
  const category = value as Record<string, unknown>
  return typeof category.name === 'string'
    && typeof category.count === 'number'
    && typeof category.sales === 'string'
    && typeof category.color === 'string'
    && typeof category.initials === 'string'
}

function isCategoryList(value: unknown): value is Category[] {
  return Array.isArray(value) && value.every(isCategory)
}

export const categories = ref(loadStoredValue('froze-store.categories', initialCategories, isCategoryList))
persistStoredValue('froze-store.categories', categories)

const colors = ['#7c6cf2', '#ef9b62', '#54b6a5', '#e66d8d', '#5da4dc', '#9aac5b']

export function addCategory(name: string) {
  const normalizedName = name.trim()
  if (!normalizedName || categories.value.some((category) => category.name.toLowerCase() === normalizedName.toLowerCase())) {
    return false
  }

  const initials = normalizedName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
  categories.value.push({
    name: normalizedName,
    count: 0,
    sales: '$0.00',
    color: colors[categories.value.length % colors.length],
    initials,
  })

  return true
}
