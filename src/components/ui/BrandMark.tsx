interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

export function BrandMark({ className = 'w-8 h-8', inverted = false }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        width="36"
        height="36"
        rx="9"
        fill={inverted ? '#122D52' : '#0B1F3A'}
      />
      <path
        d="M9.5 23.5L15 18L19 22L26.5 12.5"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 12.5H26.5V17.5"
        stroke="#10B981"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 12.5H17"
        stroke="#F7F6F2"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.85"
      />
      <path
        d="M9.5 16.5H13.5"
        stroke="#F7F6F2"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}
