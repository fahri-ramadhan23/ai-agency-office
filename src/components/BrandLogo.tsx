export function BrandLogo() {
  return (
    <div className="brand-crest" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
        <rect x="2" y="2" width="36" height="36" rx="9" fill="#0f172a" />
        <rect
          x="4.5"
          y="4.5"
          width="31"
          height="31"
          rx="7"
          stroke="#d4af37"
          strokeWidth="1"
          strokeOpacity="0.55"
        />
        <path
          d="M13 11H27M13 11V29M13 20H23.5"
          stroke="#f8fafc"
          strokeWidth="2.3"
          strokeLinecap="square"
        />
        <path d="M23.5 29H27" stroke="#d4af37" strokeWidth="2.3" strokeLinecap="square" />
      </svg>
    </div>
  );
}
