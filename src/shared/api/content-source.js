/**
 * Single entry point for site content.
 *
 * With Supabase env vars set, reads from the database (table names match the
 * collection names, columns are snake_case and mapped to camelCase here).
 * Without them, serves the local seed JSON from src/content (demo mode).
 * Feature api.js files only call this module, so nothing else changes.
 */
import { isSupabaseConfigured } from '@/shared/lib/supabase-config'

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0)

const toCamel = (key) => key.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
const toSnake = (key) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)
const mapKeys = (row, fn) => Object.fromEntries(Object.entries(row).map(([k, v]) => [fn(k), v]))

// The Supabase client is large (~200 kB), so it is loaded only when actually used: by the admin.
const getClient = () => import('@/shared/lib/supabase').then((m) => m.supabase)

/**
 * Public pages read through plain PostgREST requests with the anon key, so visitors never download
 * the client. The admin keeps using the client: its session sees rows RLS hides from anon
 * (unpublished custom pages) and must not be served a stale public copy.
 */
const inAdmin = () => window.location.pathname.startsWith('/admin')

async function restSelect(table, query) {
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  })
  if (!res.ok) throw new Error(`${table}: ${res.status} ${await res.text()}`)
  return res.json()
}

const localSource = {
  async load() {
    const [profile, projects, posters, teams, pages] = await Promise.all([
      import('@/content/profile.json'),
      import('@/content/projects.json'),
      import('@/content/posters.json'),
      import('@/content/teams.json'),
      import('@/content/pages.json'),
    ]).then((mods) => mods.map((m) => m.default))
    this.collections = { projects, posters, teams, pages }
    this.profile ??= profile
    return this
  },

  async list(name) {
    const { collections } = await this.load()
    const items = collections[name]
    if (!items) throw new Error(`Unknown collection: ${name}`)
    return [...items].sort(byOrder)
  },

  async getProfile() {
    return (await this.load()).profile
  },

  // Demo mode: kept in memory only, gone after a reload.
  async updateProfile(patch) {
    await this.load()
    this.profile = { ...this.profile, ...patch }
    return this.profile
  },
}

const supabaseSource = {
  async list(name) {
    if (!inAdmin()) return (await restSelect(name, 'select=*&order=order.asc')).map((row) => mapKeys(row, toCamel))
    const supabase = await getClient()
    const { data, error } = await supabase.from(name).select('*').order('order')
    if (error) throw error
    return data.map((row) => mapKeys(row, toCamel))
  },

  async getProfile() {
    if (!inAdmin()) return (await restSelect('profile', 'select=data&limit=1'))[0]?.data ?? null
    const supabase = await getClient()
    const { data, error } = await supabase.from('profile').select('data').maybeSingle()
    if (error) throw error
    return data?.data ?? null
  },

  /** Shallow-merges `patch` into the profile row. Requires an admin session (RLS). */
  async updateProfile(patch) {
    const supabase = await getClient()
    const current = (await this.getProfile()) ?? {}
    const next = { ...current, ...patch }
    const { error } = await supabase
      .from('profile')
      .upsert({ id: true, data: next, updated_at: new Date().toISOString() })
    if (error) throw error
    return next
  },
}

const source = isSupabaseConfigured ? supabaseSource : localSource

export const contentSource = {
  /** @param {'projects'|'posters'|'teams'|'pages'} name */
  list: (name) => source.list(name),

  async getOne(name, id) {
    const items = await source.list(name)
    return items.find((item) => item.id === id || item.slug === id) ?? null
  },

  getProfile: () => source.getProfile(),
  updateProfile: (patch) => source.updateProfile(patch),

  /** Inserts or updates one item (camelCase, must have `id`). Returns the saved item. */
  save: async (name, item) => writable().save(name, item),

  /** Updates several items at once (e.g. new `order` values after reordering). */
  saveMany: async (name, items) => writable().saveMany(name, items),

  remove: async (name, id) => writable().remove(name, id),

  /** Uploads a file to the public `media` bucket. Returns `{ url, path }`. */
  uploadFile: async (path, file) => writable().uploadFile(path, file),

  /** Deletes files from the `media` bucket by their paths. Missing files are ignored. */
  removeFiles: async (paths) => writable().removeFiles(paths),
}

const DEMO_ERROR = 'Демо-режим: збереження працює лише з підключеним Supabase.'
const writable = () => {
  if (!isSupabaseConfigured) throw new Error(DEMO_ERROR)
  return supabaseWriter
}

const supabaseWriter = {
  async save(name, item) {
    const supabase = await getClient()
    const { data, error } = await supabase.from(name).upsert(mapKeys(item, toSnake)).select().single()
    if (error) throw error
    return mapKeys(data, toCamel)
  },

  async saveMany(name, items) {
    if (!items.length) return []
    const supabase = await getClient()
    const { data, error } = await supabase.from(name).upsert(items.map((item) => mapKeys(item, toSnake))).select()
    if (error) throw error
    return data.map((row) => mapKeys(row, toCamel))
  },

  async remove(name, id) {
    const supabase = await getClient()
    const { error } = await supabase.from(name).delete().eq('id', id)
    if (error) throw error
  },

  async uploadFile(path, file) {
    const supabase = await getClient()
    const bucket = supabase.storage.from('media')
    const { error } = await bucket.upload(path, file, { contentType: file.type, cacheControl: '31536000', upsert: false })
    if (error) throw error
    return { url: bucket.getPublicUrl(path).data.publicUrl, path }
  },

  async removeFiles(paths) {
    const list = paths.filter(Boolean)
    if (!list.length) return
    const supabase = await getClient()
    const { error } = await supabase.storage.from('media').remove(list)
    if (error) throw error
  },
}
