import type { AppData } from './types'

const STORAGE_KEY = 'dnd-status-tracker'

const defaultData: AppData = {
  party: [],
  combat: null,
}

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultData
    return { ...defaultData, ...JSON.parse(raw) }
  } catch {
    return defaultData
  }
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function createId(): string {
  return crypto.randomUUID()
}
