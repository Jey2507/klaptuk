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

// The Supabase client is large, so it is loaded only when actually used.
const getClient = () => import('@/shared/lib/supabase').then((m) => m.supabase)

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
    const supabase = await getClient()
    const { data, error } = await supabase.from(name).select('*').order('order')
    if (error) throw error
    return data.map((row) => mapKeys(row, toCamel))
  },

  async getProfile() {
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

  /** camelCase object -> snake_case row, for admin writes. */
  toRow: (item) => mapKeys(item, toSnake),
}
