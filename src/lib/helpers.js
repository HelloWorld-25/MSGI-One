// Colors used for the initial-letter avatars
const AVATAR_COLORS = [
  '#1B2A6B', '#2D3E8F', '#0E7490', '#047857', '#B45309',
  '#9D174D', '#6D28D9', '#B91C1C', '#0F766E', '#4338CA',
]

// "Priya Raman" -> "PR",  "Arun" -> "A"
export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Same name always gives the same color
export function getAvatarColor(name = '') {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 100000
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}

// Makes user text safe to put inside HTML strings (used by map popups)
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
    return map[ch]
  })
}