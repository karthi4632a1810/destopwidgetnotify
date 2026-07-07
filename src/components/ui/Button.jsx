import React from 'react'

const variants = {
  primary:   'btn-primary',
  secondary: 'btn-secondary',
  ghost:     'btn-ghost',
  danger:    'btn-danger',
}

const sizes = {
  sm: 'text-xs px-3 py-1.5 gap-1.5',
  md: '',
  lg: 'text-base px-5 py-3 gap-2.5',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  className = '',
  id,
  onClick,
  type = 'button',
  ...props
}) {
  const base = variants[variant] || variants.secondary
  const sz   = sizes[size] || ''

  return (
    <button
      id={id}
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`${base} ${sz} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0 w-4 h-4">{icon}</span>
      ) : null}
      {children}
      {iconRight && !loading && (
        <span className="flex-shrink-0 w-4 h-4">{iconRight}</span>
      )}
    </button>
  )
}
