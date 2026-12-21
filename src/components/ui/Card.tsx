import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'default' | 'muted' | 'navy' | 'emerald' | 'gold';
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-7 sm:p-8',
};

const toneMap = {
  default: 'bg-white border-[#E2E5E9] text-[#0F172A]',
  muted: 'bg-[#F2F1EC] border-[#E2E5E9] text-[#0F172A]',
  navy: 'bg-[#0B1F3A] border-[#16345C] text-white',
  emerald: 'bg-[#ECFDF5] border-[#B7EAD3] text-[#064E3B]',
  gold: 'bg-[#FBF6EC] border-[#E9D8B4] text-[#5C4112]',
};

export function Card({
  children,
  className = '',
  padding = 'md',
  tone = 'default',
}: CardProps) {
  return (
    <div
      className={`rounded-xl border transition-colors duration-150 ${toneMap[tone]} ${paddingMap[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
