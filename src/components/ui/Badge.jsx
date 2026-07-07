import React from 'react'

export default function Badge({ children, variant = 'brand', className = '' }) {
  const cls = {
    safe:    'badge-safe',
    warn:    'badge-warn',
    danger:  'badge-danger',
    urgent:  'badge-urgent',
    expired: 'badge-expired',
    brand:   'badge-brand',
  }
  return <span className={`${cls[variant] || cls.brand} ${className}`}>{children}</span>
}

export function StatusBadge({ status }) {
  const labels = { safe: 'On Track', warn: 'Soon', danger: 'Urgent', urgent: 'Critical', blink: 'CRITICAL', expired: 'Expired' }
  const variants = { safe: 'safe', warn: 'warn', danger: 'danger', urgent: 'urgent', blink: 'urgent', expired: 'expired' }
  return <Badge variant={variants[status] || 'expired'}>{labels[status] || status}</Badge>
}
