<script setup lang="ts">
import { ref } from 'vue'
import { adminProfile, profileInitials, type AdminProfile } from '../stores/adminProfile'
import { compressImageFile } from '../utils/images'

const isEditOpen = ref(false)
const isPictureProcessing = ref(false)
const formError = ref('')
const pictureInput = ref<HTMLInputElement | null>(null)
const form = ref<AdminProfile>({ ...adminProfile.value })

function openEditForm() {
  form.value = { ...adminProfile.value }
  formError.value = ''
  isEditOpen.value = true
}

function closeEditForm() {
  isEditOpen.value = false
  formError.value = ''
}

async function handlePictureUpload(event: Event) {
  const input = event.currentTarget
  if (!(input instanceof HTMLInputElement)) return

  const file = input.files?.[0]
  if (!file) return

  isPictureProcessing.value = true
  formError.value = ''
  try {
    form.value.picture = await compressImageFile(file)
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Could not process the selected picture.'
    input.value = ''
  } finally {
    isPictureProcessing.value = false
  }
}

function removePicture() {
  form.value.picture = ''
  if (pictureInput.value) pictureInput.value.value = ''
}

function saveProfile() {
  const name = form.value.name.trim()
  const role = form.value.role.trim()
  if (!name || !role) {
    formError.value = 'Enter a name and role before saving.'
    return
  }

  Object.assign(adminProfile.value, {
    ...form.value,
    name,
    role,
    email: form.value.email.trim(),
    phone: form.value.phone.trim(),
    facebook: form.value.facebook.trim(),
    telegram: form.value.telegram.trim(),
    instagram: form.value.instagram.trim(),
  })
  closeEditForm()
}
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">Account</p>
        <h1>My Profile</h1>
      </div>
      <button class="primary-button" @click="openEditForm">Edit profile</button>
    </div>

    <section class="profile-layout">
      <article class="panel profile-card">
        <div class="profile-avatar">
          <img v-if="adminProfile.picture" :src="adminProfile.picture" :alt="adminProfile.name" />
          <template v-else>{{ profileInitials(adminProfile.name) }}</template>
        </div>
        <h2>{{ adminProfile.name }}</h2>
        <p class="profile-role">{{ adminProfile.role }}</p>
        <span class="profile-status"><i></i> Active account</span>
      </article>

      <article class="panel profile-details">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Personal information</p>
            <h2>Account details</h2>
          </div>
        </div>
        <dl class="profile-detail-list">
          <div><dt>Full name</dt><dd>{{ adminProfile.name }}</dd></div>
          <div><dt>Role</dt><dd>{{ adminProfile.role }}</dd></div>
          <div><dt>Store</dt><dd>Froze Store</dd></div>
          <div><dt>Access level</dt><dd>Store management</dd></div>
          <div v-if="adminProfile.email"><dt>Email</dt><dd>{{ adminProfile.email }}</dd></div>
          <div v-if="adminProfile.phone"><dt>Phone</dt><dd>{{ adminProfile.phone }}</dd></div>
        </dl>
      </article>

      <article class="panel profile-contact">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Get in touch</p>
            <h2>Contact</h2>
          </div>
        </div>
        <div class="contact-icons" aria-label="Contact methods">
          <div class="contact-entry">
            <span class="contact-icon facebook" role="img" aria-label="Facebook">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.5-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.2v3H10v8h3.5Z" /></svg>
            </span>
            <small>{{ adminProfile.facebook || 'Facebook' }}</small>
          </div>
          <div class="contact-entry">
            <span class="contact-icon telegram" role="img" aria-label="Telegram">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21.5 3.5-18.7 7.2c-.8.3-.8 1.4.1 1.7l4.8 1.5 1.8 5.2c.3.8 1.3.9 1.7.2l2.7-4 4.7 3.5c.6.4 1.4.1 1.6-.6l3.2-13.6c.2-.8-.8-1.5-1.9-.9ZM9 13.4l9.1-6.1-7.5 7.7-.3 2.5L9 13.4Z" /></svg>
            </span>
            <small>{{ adminProfile.telegram || 'Telegram' }}</small>
          </div>
          <div class="contact-entry">
            <span class="contact-icon instagram" role="img" aria-label="Instagram">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle class="icon-dot" cx="17.5" cy="6.8" r="1" /></svg>
            </span>
            <small>{{ adminProfile.instagram || 'Instagram' }}</small>
          </div>
          <div class="contact-entry">
            <span class="contact-icon phone" role="img" aria-label="Phone">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h3l2 5-2 1.5a15 15 0 0 0 6.5 6.5L16 14l5 2v3c0 1.1-.9 2-2 2C10.7 21 3 13.3 3 5c0-1.1.9-2 2-2Z" /></svg>
            </span>
            <small>{{ adminProfile.phone || 'Phone' }}</small>
          </div>
        </div>
      </article>
    </section>

    <div v-if="isEditOpen" class="modal-backdrop" @click.self="closeEditForm">
      <section class="product-modal" role="dialog" aria-modal="true" aria-labelledby="profile-form-title">
        <div class="modal-heading">
          <div>
            <p class="eyebrow">Account</p>
            <h2 id="profile-form-title">Edit profile</h2>
          </div>
          <button class="modal-close" aria-label="Close form" @click="closeEditForm">×</button>
        </div>
        <form class="product-form" @submit.prevent="saveProfile">
          <div class="profile-picture-picker">
            <div class="profile-picture-preview">
              <img v-if="form.picture" :src="form.picture" alt="Profile picture preview" />
              <span v-else>{{ profileInitials(form.name) }}</span>
            </div>
            <div class="image-picker-actions">
              <label class="upload-button">
                {{ isPictureProcessing ? 'Preparing picture…' : 'Choose picture' }}
                <input
                  ref="pictureInput"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  :disabled="isPictureProcessing"
                  @change="handlePictureUpload"
                />
              </label>
              <button v-if="form.picture" type="button" class="delete-button" @click="removePicture">Remove picture</button>
              <small>JPG, PNG, or WebP · up to 10 MB</small>
            </div>
          </div>
          <label>
            Full name
            <input v-model="form.name" required maxlength="80" />
          </label>
          <label>
            Role
            <input v-model="form.role" required maxlength="60" />
          </label>
          <label>
            Email
            <input v-model="form.email" type="email" maxlength="120" placeholder="name@example.com" />
          </label>
          <label>
            Phone
            <input v-model="form.phone" type="tel" maxlength="40" placeholder="+1 555 123 4567" />
          </label>
          <div class="form-row">
            <label>
              Facebook
              <input v-model="form.facebook" maxlength="120" placeholder="Profile name or link" />
            </label>
            <label>
              Telegram
              <input v-model="form.telegram" maxlength="120" placeholder="@username" />
            </label>
          </div>
          <label>
            Instagram
            <input v-model="form.instagram" maxlength="120" placeholder="@username" />
          </label>
          <p v-if="formError" class="form-error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" class="filter-button" @click="closeEditForm">Cancel</button>
            <button type="submit" class="primary-button" :disabled="isPictureProcessing">Save profile</button>
          </div>
        </form>
      </section>
    </div>
  </div>
</template>
