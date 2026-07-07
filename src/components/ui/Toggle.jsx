import React from 'react'

export default function Toggle({ id, checked, onChange, label, description, size = 'md' }) {
  const sizes = {
    sm: { track: 'w-8 h-4', thumb: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-10 h-5', thumb: 'w-3.5 h-3.5', translate: 'translate-x-5' },
  }
  const s = sizes[size] || sizes.md

  return (
    <label
      htmlFor={id}
      className="flex items-start gap-3 cursor-pointer group"
    >
      <div className="relative flex-shrink-0 mt-0.5">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`
            ${s.track} rounded-full transition-all duration-200
            ${checked ? 'bg-brand-500' : 'bg-white/10 group-hover:bg-white/15'}
          `}
        />
        <div
          className={`
            absolute top-[3px] left-[3px] ${s.thumb} rounded-full bg-white shadow-sm
            transition-transform duration-200
            ${checked ? s.translate : 'translate-x-0'}
          `}
        />
      </div>
      {(label || description) && (
        <div>
          {label && <p className="text-sm font-medium text-text-primary leading-tight">{label}</p>}
          {description && <p className="text-xs text-text-muted mt-0.5">{description}</p>}
        </div>
      )}
    </label>
  )
}
