<script setup lang="ts">
import { computed, ref } from 'vue'
import { categories as categoryList } from '../stores/categories'
import { addToCart, getCartQuantity, removeFromCart } from '../stores/cart'
import { products, type Product, type ProductStatus } from '../stores/products'
import { compressImageFile } from '../utils/images'

type ProductForm = Omit<Product, 'id' | 'color'>

const categories = computed(() => categoryList.value.map((category) => category.name))
const colors = ['#d9d5ff', '#d6edf7', '#ffe3c9', '#d9ece7', '#f6d8df', '#e6e9bd']
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')
const cartMessage = ref('')
const isFormOpen = ref(false)
const editingId = ref<number | null>(null)
const formError = ref('')
const isImageProcessing = ref(false)
const imageInput = ref<HTMLInputElement | null>(null)
const form = ref<ProductForm>(emptyForm())

function emptyForm(): ProductForm {
  return { name: '', sku: '', category: categories.value[0] ?? '', stock: 0, price: 0, image: '', status: 'Out of stock' }
}

function productInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}

const filteredProducts = computed(() => products.value.filter((product) => {
  const query = searchQuery.value.trim().toLowerCase()
  const matchesQuery = !query || [product.name, product.sku, product.category].some((value) => value.toLowerCase().includes(query))
  const matchesCategory = !selectedCategory.value || product.category === selectedCategory.value
  const matchesStatus = !selectedStatus.value || product.status === selectedStatus.value
  return matchesQuery && matchesCategory && matchesStatus
}))

function openAddForm() {
  editingId.value = null
  form.value = emptyForm()
  formError.value = ''
  isFormOpen.value = true
}

function openEditForm(product: Product) {
  editingId.value = product.id
  form.value = {
    name: product.name,
    sku: product.sku,
    category: product.category,
    stock: product.stock,
    price: product.price,
    image: product.image ?? '',
    status: product.status,
  }
  formError.value = ''
  isFormOpen.value = true
}

function closeForm() {
  isFormOpen.value = false
  formError.value = ''
}

async function handleImageUpload(event: Event) {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.[0]
  if (!file) return

  isImageProcessing.value = true
  formError.value = ''
  try {
    form.value.image = await compressImageFile(file)
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not process the selected image.'
    input.value = ''
  } finally {
    isImageProcessing.value = false
  }
}

function removeImage() {
  form.value.image = ''
  if (imageInput.value) imageInput.value.value = ''
}

function saveProduct() {
  const name = form.value.name.trim()
  const sku = form.value.sku.trim()
  const duplicateSku = products.value.some((product) =>
    product.sku.toLowerCase() === sku.toLowerCase() && product.id !== editingId.value,
  )

  if (duplicateSku) {
    formError.value = 'That SKU is already used by another product.'
    return
  }

  if (!name || !sku || !form.value.category || form.value.stock < 0 || form.value.price < 0 || !form.value.status) {
    formError.value = 'Enter a valid name, SKU, category, stock quantity, price, and status.'
    return
  }

  if (editingId.value === null) {
    const id = Math.max(0, ...products.value.map((product) => product.id)) + 1
    products.value.push({ ...form.value, id, name, sku, color: colors[(id - 1) % colors.length] })
  } else {
    const product = products.value.find((item) => item.id === editingId.value)
    if (!product) {
      formError.value = 'This product could not be found. Close the form and try again.'
      return
    }
    Object.assign(product, form.value, { name, sku })
  }

  closeForm()
}

function deleteProduct(product: Product) {
  removeFromCart(product.id)
  products.value = products.value.filter((item) => item.id !== product.id)
}

function canAddToCart(product: Product) {
  return product.status !== 'Out of stock' && getCartQuantity(product.id) < product.stock
}

function handleAddToCart(product: Product) {
  const result = addToCart(product)
  cartMessage.value = result === 'added'
    ? `${product.name} added to cart.`
    : result === 'limit'
      ? `Only ${product.stock} ${product.stock === 1 ? 'unit is' : 'units are'} available.`
      : `${product.name} is out of stock.`
}
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <div><p class="eyebrow">Inventory</p><h1>Products</h1></div>
      <button class="primary-button" @click="openAddForm">+ Add product</button>
    </div>

    <section class="panel products-panel">
      <div class="table-toolbar">
        <label class="search-box">⌕ <input v-model="searchQuery" type="search" placeholder="Search products" /></label>
        <select v-model="selectedCategory" class="filter-button" aria-label="Filter by category">
          <option value="">All categories</option>
          <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
        </select>
        <select v-model="selectedStatus" class="filter-button" aria-label="Filter by stock status">
          <option value="">All statuses</option>
          <option>In stock</option>
          <option>Low stock</option>
          <option>Out of stock</option>
        </select>
      </div>
      <p v-if="cartMessage" class="cart-feedback" role="status">{{ cartMessage }}</p>
      <div v-if="filteredProducts.length" class="product-grid">
        <article v-for="product in filteredProducts" :key="product.id" class="inventory-product-card">
          <div class="product-image-stage">
            <img v-if="product.image" :src="product.image" :alt="product.name" />
            <div v-else class="product-image-placeholder" :style="{ background: product.color }">
              <span>{{ productInitials(product.name) }}</span>
            </div>
            <span class="status product-card-status" :class="product.status.toLowerCase().replaceAll(' ', '-')">
              {{ product.status }}
            </span>
          </div>
          <div class="inventory-product-info">
            <div class="product-card-meta"><span>{{ product.category }}</span><span>{{ product.sku }}</span></div>
            <h2>{{ product.name }}</h2>
            <p class="product-stock">{{ product.stock }} in stock</p>
            <div class="product-card-footer">
              <strong>${{ product.price.toFixed(2) }}</strong>
              <div class="product-actions">
                <button class="text-button" :aria-label="`Edit ${product.name}`" @click="openEditForm(product)">Edit</button>
                <button class="delete-button" :aria-label="`Delete ${product.name}`" @click="deleteProduct(product)">Delete</button>
              </div>
            </div>
            <button
              class="add-to-cart-button"
              :class="{ 'out-of-stock-button': product.status === 'Out of stock' || product.stock <= 0 }"
              :disabled="!canAddToCart(product)"
              @click="handleAddToCart(product)"
            >
              <template v-if="product.stock <= 0 || product.status === 'Out of stock'">Out of stock</template>
              <template v-else-if="getCartQuantity(product.id) >= product.stock">Stock limit reached</template>
              <template v-else>Add to cart</template>
            </button>
          </div>
        </article>
      </div>
      <div v-else class="product-empty-state">No products match your search or filters.</div>
      <div class="pagination">
        <span>Showing {{ filteredProducts.length }} of {{ products.length }} products</span>
      </div>
    </section>

    <div v-if="isFormOpen" class="modal-backdrop" @click.self="closeForm">
      <section class="product-modal" role="dialog" aria-modal="true" :aria-labelledby="'product-form-title'">
        <div class="modal-heading">
          <div>
            <p class="eyebrow">Inventory</p>
            <h2 id="product-form-title">{{ editingId === null ? 'Add product' : 'Edit product' }}</h2>
          </div>
          <button class="modal-close" aria-label="Close form" @click="closeForm">×</button>
        </div>
        <form class="product-form" @submit.prevent="saveProduct">
          <label>
            Product name
            <input v-model="form.name" required maxlength="100" placeholder="e.g. Froze Berry Pack" />
          </label>
          <label>
            SKU
            <input v-model="form.sku" required maxlength="40" placeholder="e.g. FB-1001" />
          </label>
          <label>
            Category
            <select v-model="form.category" required>
              <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
            </select>
          </label>
          <label>
            Status
            <select v-model="form.status" required>
              <option value="In stock">In stock</option>
              <option value="Low stock">Low stock</option>
              <option value="Out of stock">Out of stock</option>
            </select>
          </label>
          <div class="form-row">
            <label>
              Stock
              <input v-model.number="form.stock" type="number" min="0" step="1" required />
            </label>
            <label>
              Price ($)
              <input v-model.number="form.price" type="number" min="0" step="0.01" required />
            </label>
          </div>
          <div class="image-picker">
            <div class="image-preview" :style="{ background: form.image ? '#fff' : '#f5f4fc' }">
              <img v-if="form.image" :src="form.image" alt="Product image preview" />
              <span v-else>Image preview</span>
            </div>
            <div class="image-picker-actions">
              <label class="upload-button">
                {{ isImageProcessing ? 'Preparing image…' : 'Choose picture' }}
                <input
                  ref="imageInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="isImageProcessing"
                  @change="handleImageUpload"
                />
              </label>
              <button v-if="form.image" type="button" class="delete-button" @click="removeImage">Remove picture</button>
              <small>JPG, PNG, or WebP · up to 10 MB</small>
            </div>
          </div>
          <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" class="filter-button" @click="closeForm">Cancel</button>
            <button type="submit" class="primary-button" :disabled="isImageProcessing">{{ editingId === null ? 'Add product' : 'Save changes' }}</button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>
