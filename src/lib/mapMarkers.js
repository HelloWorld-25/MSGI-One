import L from './leaflet'
import { escapeHtml, getAvatarColor, getInitials } from './helpers'

// One alumnus pin: a colored circle with initials (gold ring = open to mentor)
export function createPinIcon(p) {
  const color = getAvatarColor(p.full_name)
  const mentor = p.open_to_mentor ? ' mentor' : ''
  return L.divIcon({
    className: 'msgi-pin-wrap',
    html: `<div class="msgi-pin${mentor}" style="background:${color}">${escapeHtml(
      getInitials(p.full_name)
    )}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -20],
  })
}

// A cluster bubble: navy circle with the count in gold
export function createClusterIcon(cluster) {
  const count = cluster.getChildCount()
  const size = count < 10 ? 38 : count < 100 ? 46 : 54
  return L.divIcon({
    className: 'msgi-cluster-wrap',
    html: `<div class="msgi-cluster" style="width:${size}px;height:${size}px">${count}</div>`,
    iconSize: L.point(size, size),
  })
}

// The popup shown when a pin is clicked
export function createPopupHtml(p) {
  const color = getAvatarColor(p.full_name)
  const name = escapeHtml(p.full_name || 'MSGIan')
  const job =
    p.job_role && p.company
      ? `${escapeHtml(p.job_role)} at ${escapeHtml(p.company)}`
      : escapeHtml(p.job_role || p.company || '')
  const batchAndDept = [p.batch_year ? `Batch of ${p.batch_year}` : '', p.department]
    .filter(Boolean)
    .map(escapeHtml)
    .join(' · ')
  const url = escapeHtml(`/alumni/${encodeURIComponent(p.id)}`)

  return `
    <div class="msgi-popup">
      <div class="msgi-popup-head">
        <div class="msgi-popup-avatar" style="background:${color}">${escapeHtml(
          getInitials(p.full_name)
        )}</div>
        <div>
          <div class="msgi-popup-name">${name}</div>
          ${job ? `<div class="msgi-popup-job">${job}</div>` : ''}
        </div>
      </div>
      <div class="msgi-popup-meta">📍 ${escapeHtml(p.city)}, ${escapeHtml(p.country)}</div>
      ${batchAndDept ? `<div class="msgi-popup-meta">🎓 ${batchAndDept}</div>` : ''}
      ${p.open_to_mentor ? '<div class="msgi-popup-badge">Open to mentor</div>' : ''}
      <a class="msgi-popup-btn" href="${url}" data-nav="${url}">View profile</a>
    </div>
  `
}