export function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Scripture Quest logo">
      <rect width="64" height="64" rx="16" fill="#101C30" />
      <circle cx="32" cy="32" r="18" fill="none" stroke="#D6AD60" strokeWidth="1.6" />
      <path d="M32 16v6M32 42v6M16 32h6M42 32h6" stroke="#D6AD60" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20 38c4-8 8-10 12-10s8 2 12 10" fill="none" stroke="#F8F5ED" strokeWidth="2" />
      <path d="M22 28h20v14H22z" fill="#F8F5ED" />
      <path d="M32 28v14" stroke="#101C30" strokeWidth="1.4" />
      <path d="M24 32h6M34 32h6M24 36h6M34 36h6" stroke="#182A46" strokeWidth="1.2" />
    </svg>
  )
}
