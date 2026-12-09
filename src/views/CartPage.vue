<script setup lang="ts">
import { computed } from 'vue'
import { cartItems, removeFromCart, setCartQuantity } from '../stores/cart'
import { products } from '../stores/products'

const cartEntries = computed(() => cartItems.value.flatMap((item) => {
  const product = products.value.find((product) => product.id === item.productId)
  return product ? [{ product, quantity: item.quantity }] : []
}))

const subtotal = computed(() => cartEntries.value.reduce(
  (total, entry) => total + entry.product.price * entry.quantity,
  0,
))

const itemCount = computed(() => cartEntries.value.reduce((total, entry) => total + entry.quantity, 0))

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

function changeQuantity(productId: number, quantity: number, stock: number) {
  setCartQuantity(productId, quantity, stock)
}
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">Order</p>
        <h1>Shopping cart</h1>
      </div>
      <a class="filter-button cart-continue-link" href="#products">Continue shopping</a>
    </div>

    <div v-if="cartEntries.length" class="cart-layout">
      <section class="panel cart-items-panel" aria-label="Products in cart">
        <div class="cart-panel-heading">
          <h2>Your items</h2>
          <span>{{ itemCount }} {{ itemCount === 1 ? 'item' : 'items' }}</span>
        </div>
        <article v-for="entry in cartEntries" :key="entry.product.id" class="cart-line">
          <div class="cart-product-image" :style="{ background: entry.product.color }">
            <img v-if="entry.product.image" :src="entry.product.image" :alt="entry.product.name" />
            <span v-else>{{ initials(entry.product.name) }}</span>
          </div>
          <div class="cart-product-info">
            <p class="eyebrow">{{ entry.product.category }} · {{ entry.product.sku }}</p>
            <h3>{{ entry.product.name }}</h3>
            <span
              class="status"
              :class="entry.product.status.toLowerCase().replaceAll(' ', '-')"
            >{{ entry.product.status }}</span>
          </div>
          <div class="cart-quantity">
            <button
              aria-label="Decrease quantity"
              :disabled="entry.quantity <= 1"
              @click="changeQuantity(entry.product.id, entry.quantity - 1, entry.product.stock)"
            >−</button>
            <span>{{ entry.quantity }}</span>
            <button
              aria-label="Increase quantity"
              :disabled="entry.product.status === 'Out of stock' || entry.quantity >= entry.product.stock"
              @click="changeQuantity(entry.product.id, entry.quantity + 1, entry.product.stock)"
            >+</button>
          </div>
          <div class="cart-line-price">
            <strong>${{ (entry.product.price * entry.quantity).toFixed(2) }}</strong>
            <small>${{ entry.product.price.toFixed(2) }} each</small>
          </div>
          <button
            class="cart-remove-button"
            :aria-label="`Remove ${entry.product.name} from cart`"
            @click="removeFromCart(entry.product.id)"
          >Remove</button>
        </article>
      </section>

      <aside class="panel cart-summary">
        <h2>Order summary</h2>
        <div><span>Items</span><strong>{{ itemCount }}</strong></div>
        <div><span>Subtotal</span><strong>${{ subtotal.toFixed(2) }}</strong></div>
        <p>Shipping and taxes are calculated separately.</p>
        <a href="#products" class="primary-button">Continue shopping</a>
      </aside>
    </div>

    <section v-else class="panel cart-empty-state">
      <div class="cart-empty-icon">◇</div>
      <h2>Your cart is empty</h2>
      <p>Add products to your cart to review them here.</p>
      <a href="#products" class="primary-button">Browse products</a>
    </section>
  </div>
</template>
