import { ref } from 'vue'
import { loadStoredValue, persistStoredValue } from './persistence'

export type ProductStatus = 'In stock' | 'Low stock' | 'Out of stock'

export type Product = {
  id: number
  name: string
  sku: string
  category: string
  stock: number
  price: number
  color: string
  image?: string
  status: ProductStatus
}

type StoredProduct = Omit<Product, 'status'> & { status?: ProductStatus }

const initialProducts: Product[] = [
  { id: 1, name: 'Wireless Headphones', sku: 'WH-1048', category: 'Electronics', stock: 128, price: 249, color: '#d9d5ff', status: 'In stock' },
  { id: 2, name: 'Smart Watch S2', sku: 'SW-2041', category: 'Electronics', stock: 64, price: 189, color: '#d6edf7', status: 'In stock' },
  { id: 3, name: 'Minimal Desk Lamp', sku: 'DL-3086', category: 'Furniture', stock: 12, price: 78.5, color: '#ffe3c9', status: 'Low stock' },
  { id: 4, name: 'Mechanical Keyboard', sku: 'MK-4092', category: 'Accessories', stock: 0, price: 129, color: '#d9ece7', status: 'Out of stock' },
  { id: 5, name: 'Canvas Backpack', sku: 'CB-5124', category: 'Accessories', stock: 84, price: 59, color: '#f6d8df', status: 'In stock' },
]

function statusFromStock(stock: number): ProductStatus {
  if (stock === 0) return 'Out of stock'
  if (stock <= 20) return 'Low stock'
  return 'In stock'
}

function isProduct(value: unknown): value is StoredProduct {
  if (typeof value !== 'object' || value === null) return false
  const product = value as Record<string, unknown>
  return typeof product.id === 'number'
    && typeof product.name === 'string'
    && typeof product.sku === 'string'
    && typeof product.category === 'string'
    && typeof product.stock === 'number'
    && typeof product.price === 'number'
    && typeof product.color === 'string'
    && (product.image === undefined || typeof product.image === 'string')
    && (product.status === undefined || product.status === 'In stock' || product.status === 'Low stock' || product.status === 'Out of stock')
}

function isProductList(value: unknown): value is StoredProduct[] {
  return Array.isArray(value) && value.every(isProduct)
}

const storedProducts = loadStoredValue<StoredProduct[]>('froze-store.products', initialProducts, isProductList)
export const products = ref<Product[]>(storedProducts.map((product) => ({
  ...product,
  status: product.status ?? statusFromStock(product.stock),
})))
persistStoredValue('froze-store.products', products)
