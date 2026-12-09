import { watch, type Ref } from 'vue'

export function loadStoredValue<T>(
  key: string,
  initialValue: T,
  isValid: (value: unknown) => value is T,
): T {
  if (typeof window === 'undefined') return initialValue

  const savedValue = window.localStorage.getItem(key)
  if (savedValue === null) return initialValue

  const value: unknown = JSON.parse(savedValue)
  if (!isValid(value)) {
    throw new Error(`Saved data for "${key}" is invalid.`)
  }

  return value
}

export function persistStoredValue<T>(key: string, value: Ref<T>) {
  watch(value, (updatedValue) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, JSON.stringify(updatedValue))
    }
  }, { deep: true })
}
