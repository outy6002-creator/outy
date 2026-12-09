<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import DashboardPage from './views/DashboardPage.vue'
import ProductsPage from './views/ProductsPage.vue'
import ProfilePage from './views/ProfilePage.vue'
import CartPage from './views/CartPage.vue'
import { adminProfile, profileInitials } from './stores/adminProfile'
import { cartCount } from './stores/cart'

type Page = 'dashboard' | 'products' | 'cart' | 'profile'

const currentPage = ref<Page>('dashboard')

const readHash = () => {
  const hash = window.location.hash.replace('#', '') as Page
  currentPage.value = ['dashboard', 'products', 'cart', 'profile'].includes(hash) ? hash : 'dashboard'
}

onMounted(() => {
  readHash()
  window.addEventListener('hashchange', readHash)
})

onUnmounted(() => window.removeEventListener('hashchange', readHash))
</script>

<template>
  <div class="admin-shell">
    <aside class="sidebar">
      <a class="brand" href="#dashboard" aria-label="Froze Store dashboard">
        <span class="brand-mark">F</span>
        <strong>Froze Store</strong>
      </a>
      <nav aria-label="Main navigation">
        <p class="nav-label">Menu</p>
        <a href="#dashboard" :class="{ active: currentPage === 'dashboard' }">
          <span class="nav-icon">⌂</span> Dashboard
        </a>
        <a href="#products" :class="{ active: currentPage === 'products' }">
          <span class="nav-icon">◇</span> Products
        </a>
        <a href="#cart" :class="{ active: currentPage === 'cart' }">
          <span class="nav-icon">🛒</span> Cart
          <span v-if="cartCount" class="nav-count">{{ cartCount }}</span>
        </a>
        <a href="#profile" :class="{ active: currentPage === 'profile' }">
          <span class="nav-icon">◉</span> Profile
        </a>
      </nav>
      <div class="sidebar-footer">
        <div class="avatar">
          <img v-if="adminProfile.picture" :src="adminProfile.picture" :alt="adminProfile.name" />
          <template v-else>{{ profileInitials(adminProfile.name) }}</template>
        </div>
        <div><strong>{{ adminProfile.name }}</strong><small>{{ adminProfile.role }}</small></div>
        <button aria-label="Account menu">•••</button>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <label class="global-search">⌕ <input type="search" placeholder="Search anything..." /></label>
        <div class="topbar-actions">
          <button aria-label="Notifications" class="notification-button">♢<span></span></button>
          <a class="profile-button" href="#profile" :aria-label="`View ${adminProfile.name} profile`">
            <span>
              <img v-if="adminProfile.picture" :src="adminProfile.picture" :alt="adminProfile.name" />
              <template v-else>{{ profileInitials(adminProfile.name) }}</template>
            </span>
            <i>⌄</i>
          </a>
        </div>
      </header>
      <main class="content">
        <DashboardPage v-if="currentPage === 'dashboard'" />
        <ProductsPage v-else-if="currentPage === 'products'" />
        <CartPage v-else-if="currentPage === 'cart'" />
        <ProfilePage v-else />
      </main>
    </div>
  </div>
</template>

