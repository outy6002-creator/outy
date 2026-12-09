import { ref } from 'vue'
import { loadStoredValue, persistStoredValue } from './persistence'

export type AdminProfile = {
  name: string
  role: string
  email: string
  phone: string
  facebook: string
  telegram: string
  instagram: string
  picture: string
}

const initialProfile: AdminProfile = {
  name: 'Phorn Outy',
  role: 'Administrator',
  email: '',
  phone: '',
  facebook: '',
  telegram: '',
  instagram: '',
  picture: '',
}

function isAdminProfile(value: unknown): value is AdminProfile {
  if (typeof value !== 'object' || value === null) return false
  const profile = value as Record<string, unknown>
  return typeof profile.name === 'string'
    && typeof profile.role === 'string'
    && typeof profile.email === 'string'
    && typeof profile.phone === 'string'
    && typeof profile.facebook === 'string'
    && typeof profile.telegram === 'string'
    && typeof profile.instagram === 'string'
    && typeof profile.picture === 'string'
}

export const adminProfile = ref(loadStoredValue('froze-store.admin-profile', initialProfile, isAdminProfile))
persistStoredValue('froze-store.admin-profile', adminProfile)

export function profileInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
}
