import { createStore, get, set, del, clear } from 'idb-keyval'

export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

const store = () => createStore('rentpadi-photos', 'photos')

export function validatePhoto(file: File): string | null {
  if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type))
    return 'Use a JPEG, PNG or WebP photo.'
  if (file.size > MAX_PHOTO_BYTES) return 'Photos must be 5 MB or smaller.'
  return null
}

/** Stores a photo in IndexedDB and returns an `idb:` reference. */
export async function savePhoto(file: File): Promise<string> {
  const err = validatePhoto(file)
  if (err) throw new Error(err)
  const id = crypto.randomUUID()
  await set(id, file, store())
  return `idb:${id}`
}

export async function loadPhoto(src: string): Promise<string | null> {
  if (!src.startsWith('idb:')) return src
  try {
    const blob = await get<Blob>(src.slice(4), store())
    return blob ? URL.createObjectURL(blob) : null
  } catch {
    return null
  }
}

export async function removePhoto(src: string): Promise<void> {
  if (!src.startsWith('idb:')) return
  try {
    await del(src.slice(4), store())
  } catch {
    /* ignore */
  }
}

export async function clearPhotos(): Promise<void> {
  try {
    await clear(store())
  } catch {
    /* ignore */
  }
}
