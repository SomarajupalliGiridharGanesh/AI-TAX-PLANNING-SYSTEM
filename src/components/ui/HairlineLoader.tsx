import React from 'react';

interface HairlineLoaderProps {
  label?: string;
  variant?: 'inline' | 'panel' | 'page';
}

/** A lightweight, indeterminate version of the Hairline scale. */
export function HairlineLoader({ label = 'Loading', variant = 'inline' }: HairlineLoaderProps) {
  return (
    <span className={`hairline-loader hairline-loader--${variant}`} role="status" aria-live="polite">
      <span className="hairline-loader__scale" aria-hidden="true">
        <span className="hairline-loader__rule" />
        <span className="hairline-loader__ink" />
        <span className="hairline-loader__ticks">
          {Array.from({ length: 11 }, (_, i) => <i key={i} />)}
        </span>
      </span>
      <span className="hairline-loader__label">{label}</span>
    </span>
  );
}
