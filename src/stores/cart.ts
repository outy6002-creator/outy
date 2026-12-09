import { computed, ref } from 'vue'
import type { Product } from './products'
import { loadStoredValue, persistStoredValue } from './persistence'

export type CartItem = {
  productId: number
  quantity: number
}

function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return typeof item.productId === 'number'
    && Number.isInteger(item.productId)
    && typeof item.quantity === 'number'
    && Number.isInteger(item.quantity)
    && item.quantity > 0
}

function isCartItemList(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.every(isCartItem)
}

export const cartItems = ref(loadStoredValue<CartItem[]>('froze-store.cart', [], isCartItemList))
persistStoredValue('froze-store.cart', cartItems)

export const cartCount = computed(() => cartItems.value.reduce((total, item) => total + item.quantity, 0))

export function getCartQuantity(productId: number) {
  return cartItems.value.find((item) => item.productId === productId)?.quantity ?? 0
}

export function addToCart(product: Product): 'added' | 'unavailable' | 'limit' {
  if (product.stock <= 0 || product.status === 'Out of stock') return 'unavailable'

  const existingItem = cartItems.value.find((item) => item.productId === product.id)
  if (existingItem) {
    if (existingItem.quantity >= product.stock) return 'limit'
    existingItem.quantity += 1
  } else {
    cartItems.value.push({ productId: product.id, quantity: 1 })
  }

  return 'added'
}

export function setCartQuantity(productId: number, quantity: number, stock: number) {
  const item = cartItems.value.find((cartItem) => cartItem.productId === productId)
  if (!item) return

  const updatedQuantity = Math.max(1, Math.floor(quantity))
  if (updatedQuantity > item.quantity && (stock <= 0 || updatedQuantity > stock)) return
  item.quantity = updatedQuantity
}

export function removeFromCart(productId: number) {
  cartItems.value = cartItems.value.filter((item) => item.productId !== productId)
}
