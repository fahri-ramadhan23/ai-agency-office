export function BrandLogo() {
  return (
    <div className="brand-crest" aria-hidden="true">
      <svg width="38" height="38" viewBox="0 0 44 44" fill="none">
        <rect
          x="2"
          y="2"
          width="40"
          height="40"
          rx="10"
          fill="#0f172a"
          stroke="#c89d54"
          strokeWidth="1.6"
        />
        <rect
          x="6"
          y="6"
          width="32"
          height="32"
          rx="7"
          stroke="#c89d54"
          strokeOpacity="0.38"
          strokeWidth="1"
        />
        {/* Architectural Monogram F + Brass Pillar Accent */}
        <path
          d="M15 31V13H29.5"
          stroke="#f8fafc"
          strokeWidth="2.5"
          strokeLinecap="square"
        />
        <path
          d="M15 21.8H26.2"
          stroke="#c89d54"
          strokeWidth="2.4"
          strokeLinecap="square"
        />
        <path
          d="M28.5 26.5V31M25.5 28.8H31.5"
          stroke="#c89d54"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
