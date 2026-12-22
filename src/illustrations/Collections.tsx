import type { CollectionId } from '../types'

export function CollectionArt({ id, className = 'h-20 w-full' }: { id: CollectionId; className?: string }) {
  if (id === 'bom') {
    return (
      <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
        <rect width="160" height="90" rx="16" fill="#2A2418" />
        <path d="M0 62c28-18 48-10 70-18s42-8 90 8v38H0z" fill="#3E4A2C" />
        <rect x="58" y="28" width="44" height="30" rx="3" fill="#D6AD60" />
        <path d="M62 34h36M62 40h36M62 46h28" stroke="#8A6A2F" strokeWidth="2" />
      </svg>
    )
  }
  if (id === 'ot') {
    return (
      <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
        <rect width="160" height="90" rx="16" fill="#3A2230" />
        <path d="M0 70 40 34l24 20 28-28 68 44v20H0z" fill="#5A3140" />
        <rect x="58" y="28" width="18" height="28" rx="3" fill="#E7D3B0" />
        <rect x="82" y="28" width="18" height="28" rx="3" fill="#E7D3B0" />
      </svg>
    )
  }
  if (id === 'nt') {
    return (
      <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
        <rect width="160" height="90" rx="16" fill="#173154" />
        <path d="M0 58c30 10 50-8 80-4s50 12 80 2v34H0z" fill="#2F5F9E" />
        <path d="M46 56h68l-10 14H56z" fill="#D6AD60" />
        <path d="M78 30v26" stroke="#F8F5ED" strokeWidth="2" />
        <path d="M78 32c12 4 16 10 16 16H78z" fill="#F8F5ED" />
      </svg>
    )
  }
  if (id === 'dc') {
    return (
      <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
        <rect width="160" height="90" rx="16" fill="#1C3328" />
        <path d="M0 64c30-10 50-6 80-12s50 4 80 10v28H0z" fill="#2F6B4F" />
        <rect x="62" y="30" width="36" height="28" fill="#E7D7B0" />
        <path d="M58 30h44l-8-10H66z" fill="#D6AD60" />
        <rect x="76" y="42" width="8" height="16" fill="#2F6B4F" />
      </svg>
    )
  }
  if (id === 'pgp') {
    return (
      <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
        <rect width="160" height="90" rx="16" fill="#241833" />
        <circle cx="118" cy="24" r="8" fill="#D6AD60" />
        <circle cx="36" cy="22" r="2" fill="#F8F5ED" />
        <circle cx="52" cy="34" r="1.5" fill="#F8F5ED" />
        <circle cx="90" cy="18" r="1.5" fill="#F8F5ED" />
        <rect x="48" y="42" width="64" height="28" rx="3" fill="#E8D7B0" />
        <path d="M56 50h48M56 56h40M56 62h44" stroke="#6B4C9A" strokeWidth="2" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 160 90" className={className} aria-hidden="true">
      <rect width="160" height="90" rx="16" fill="#163332" />
      <path d="M40 58c12-16 24-20 40-20s28 4 40 20" fill="none" stroke="#F8F5ED" strokeWidth="3" />
      <path d="M48 40h64v28H48z" fill="#F8F5ED" />
      <path d="M80 40v28" stroke="#163332" strokeWidth="2" />
      <circle cx="28" cy="28" r="6" fill="#D6AD60" />
      <circle cx="132" cy="30" r="6" fill="#8C3A4A" />
      <circle cx="24" cy="62" r="5" fill="#2F5F9E" />
      <circle cx="136" cy="60" r="5" fill="#6B4C9A" />
    </svg>
  )
}
