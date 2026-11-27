import { getAvatarColor, getInitials } from '../lib/helpers'

const SIZES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl',
  xl: 'h-24 w-24 text-3xl',
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full font-bold text-white ${SIZES[size]} ${className}`}
      style={{ backgroundColor: getAvatarColor(name) }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  )
}