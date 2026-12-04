/**
 * Single entry point for site content.
 *
 * Today it serves the local seed JSON from src/content.
 * When Supabase is connected, swap the body of `list` / `getOne` for
 * Supabase queries (table names match the collection names below).
 * Feature api.js files only call this module, so nothing else changes.
 */
import profile from '@/content/profile.json'
import projects from '@/content/projects.json'
import posters from '@/content/posters.json'
import teams from '@/content/teams.json'
import pages from '@/content/pages.json'

const collections = { projects, posters, teams, pages }

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0)

export const contentSource = {
  /** @param {'projects'|'posters'|'teams'|'pages'} name */
  async list(name) {
    const items = collections[name]
    if (!items) throw new Error(`Unknown collection: ${name}`)
    return [...items].sort(byOrder)
  },

  async getOne(name, id) {
    const items = await this.list(name)
    return items.find((item) => item.id === id || item.slug === id) ?? null
  },

  async getProfile() {
    return currentProfile
  },

  /**
   * Shallow-merges `patch` into the profile (e.g. `{ showreel: [...] }`).
   * Demo mode: kept in memory only, gone after a reload.
   * TODO Supabase: upsert into `profile` (single row, `data` jsonb), same merge.
   */
  async updateProfile(patch) {
    currentProfile = { ...currentProfile, ...patch }
    return currentProfile
  },
}

let currentProfile = profile
