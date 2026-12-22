import type { CollectionId } from '../types'

export function CollectionArt({ id, className = 'collection-art' }: { id: CollectionId; className?: string }) {
  if (id === 'bom') {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="bom-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F3D48A" />
            <stop offset="55%" stopColor="#C9A15A" />
            <stop offset="100%" stopColor="#6E7A3C" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#bom-sky)" />
        <circle cx="152" cy="34" r="18" fill="#F6E2A8" opacity="0.9" />
        <path d="M0 78c28-22 52-18 78-28 24-10 46-8 70 2 20 8 36 6 52-2v70H0z" fill="#4F6230" />
        <path d="M0 92c34-16 62-10 92-18 28-8 54-4 108 10v36H0z" fill="#2F431F" />
        <path d="M28 86 48 58l18 16 22-28 26 24 18-14 28 30v34H28z" fill="#3C4A28" opacity="0.55" />
        <rect x="78" y="52" width="44" height="28" rx="2" fill="#E2AE46" />
        <rect x="82" y="56" width="36" height="20" rx="1" fill="#C9922E" />
        <path d="M86 61h28M86 66h28M86 71h18" stroke="#7A5A1E" strokeWidth="1.6" />
        <path d="M70 84h18v16H70zM112 80h16v20h-16z" fill="#8A7350" />
      </svg>
    )
  }
  if (id === 'ot') {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="ot-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E8A06A" />
            <stop offset="50%" stopColor="#C46A4A" />
            <stop offset="100%" stopColor="#6E3340" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#ot-sky)" />
        <circle cx="46" cy="38" r="16" fill="#F0C48A" opacity="0.85" />
        <path d="M0 86 38 48l28 22 30-34 36 28 28-18 40 40v34H0z" fill="#7A3D42" />
        <path d="M0 100c40-12 78-8 120-16 28-6 52-2 80 8v28H0z" fill="#C4A07A" />
        <rect x="78" y="46" width="20" height="34" rx="3" fill="#E8D3B0" />
        <rect x="102" y="46" width="20" height="34" rx="3" fill="#E8D3B0" />
        <path d="M82 54h12M82 60h12M82 66h8M106 54h12M106 60h12M106 66h8" stroke="#8C3A4A" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'nt') {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="nt-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0D7A0" />
            <stop offset="40%" stopColor="#7BA4D4" />
            <stop offset="100%" stopColor="#1E3F6E" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#nt-sky)" />
        <circle cx="158" cy="30" r="14" fill="#F6E2A8" opacity="0.9" />
        <path d="M0 62c36-10 62-4 96-12 30-8 62-4 104 8v18H0z" fill="#2A527F" opacity="0.7" />
        <path d="M0 78c40 10 70-8 110-4 34 4 58 12 90 4v42H0z" fill="#1B4A7A" />
        <path d="M0 92c48 8 86-6 128-2 28 2 50 8 72 2v28H0z" fill="#16375C" />
        <path d="M62 78h76l-12 16H74z" fill="#E2AE46" />
        <path d="M98 46v32" stroke="#F8F6F0" strokeWidth="2" />
        <path d="M98 48c16 6 22 14 22 22H98z" fill="#F8F6F0" />
      </svg>
    )
  }
  if (id === 'dc') {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="dc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0D7A0" />
            <stop offset="45%" stopColor="#8FBF8A" />
            <stop offset="100%" stopColor="#2F6B4F" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#dc-sky)" />
        <circle cx="150" cy="32" r="15" fill="#F6E2A8" opacity="0.88" />
        <path d="M0 70c30-16 58-10 88-18 28-8 56-4 112 12v56H0z" fill="#3E7A58" />
        <path d="M0 90c36-10 70-6 108-12 30-6 58 0 92 10v32H0z" fill="#24543C" />
        <path d="M28 78c6-16 10-24 10-24s6 10 10 24" fill="#1E4330" />
        <path d="M160 74c5-14 9-22 9-22s6 10 10 22" fill="#1E4330" />
        <rect x="78" y="52" width="44" height="32" fill="#F4EFE4" />
        <path d="M72 52h56l-10-14H82z" fill="#E2AE46" />
        <rect x="94" y="66" width="12" height="18" fill="#2F6B4F" />
        <rect x="84" y="60" width="8" height="8" fill="#8FBF8A" />
        <rect x="108" y="60" width="8" height="8" fill="#8FBF8A" />
      </svg>
    )
  }
  if (id === 'pgp') {
    return (
      <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="pgp-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A1848" />
            <stop offset="100%" stopColor="#4A2E72" />
          </linearGradient>
        </defs>
        <rect width="200" height="120" fill="url(#pgp-sky)" />
        <circle cx="154" cy="30" r="12" fill="#E2AE46" />
        <circle cx="154" cy="30" r="8" fill="#2A1848" transform="translate(4,-2)" />
        <circle cx="36" cy="24" r="1.6" fill="#F8F6F0" />
        <circle cx="58" cy="38" r="1.2" fill="#F8F6F0" />
        <circle cx="88" cy="20" r="1.4" fill="#F8F6F0" />
        <circle cx="118" cy="42" r="1.1" fill="#F8F6F0" />
        <circle cx="42" cy="52" r="1" fill="#E2AE46" />
        <path d="M40 28h10M45 23v10M84 34h8M88 30v8" stroke="#E2AE46" strokeWidth="0.8" opacity="0.7" />
        <rect x="58" y="58" width="84" height="38" rx="3" fill="#E8D7B0" />
        <path d="M68 68h64M68 76h52M68 84h58" stroke="#6B4C9A" strokeWidth="2" />
        <path d="M58 58h84v6H58z" fill="#C9B48A" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="all-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E4F4E" />
          <stop offset="100%" stopColor="#163332" />
        </linearGradient>
      </defs>
      <rect width="200" height="120" fill="url(#all-sky)" />
      <ellipse cx="100" cy="78" rx="46" ry="18" fill="#E2AE46" opacity="0.28" />
      <path d="M48 78c16-22 32-28 52-28s36 6 52 28" fill="none" stroke="#F8F6F0" strokeWidth="3" />
      <path d="M56 52h88v40H56z" fill="#F8F6F0" />
      <path d="M100 52v40" stroke="#163332" strokeWidth="2" />
      <circle cx="36" cy="34" r="6" fill="#E2AE46" />
      <circle cx="164" cy="36" r="6" fill="#8C3A4A" />
      <circle cx="30" cy="78" r="5" fill="#2F5F9E" />
      <circle cx="170" cy="76" r="5" fill="#6B4C9A" />
      <circle cx="100" cy="28" r="5" fill="#2F6B4F" />
    </svg>
  )
}
