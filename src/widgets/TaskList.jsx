import React, { useMemo, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import CountdownCard from './CountdownCard'
import { sortTasks } from '../services/countdownService'
import dayjs from 'dayjs'

export default function TaskList({ tasks, maxItems, accentColor, expireBehavior, compactMode }) {
  const parentRef = useRef(null)

  // Partition: active and expired
  const { active, expired } = useMemo(() => {
    const now = dayjs()
    const a = tasks.filter((t) => !t.deadlineDate || dayjs(t.deadlineDate).isAfter(now))
    const e = tasks.filter((t) => t.deadlineDate && dayjs(t.deadlineDate).isBefore(now))
    return { active: a, expired: e }
  }, [tasks])

  const visibleActive  = active.slice(0, maxItems)
  const showExpired    = expireBehavior !== 'hide'
  const visibleExpired = showExpired ? expired.slice(0, Math.max(0, maxItems - visibleActive.length)) : []

  const allVisible = [...visibleActive, ...visibleExpired]

  // Use virtualizer for large lists
  const rowVirtualizer = useVirtualizer({
    count: allVisible.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => compactMode ? 60 : 90,
    overscan: 3,
  })

  if (allVisible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-24 text-center px-4">
        <p className="text-xs text-white/25">No tasks found</p>
      </div>
    )
  }

  return (
    <div
      ref={parentRef}
      className="overflow-y-auto overflow-x-hidden"
      style={{ height: '100%', contain: 'strict' }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualItem) => {
          const task = allVisible[virtualItem.index]
          const isExpiredTask = task.deadlineDate && dayjs(task.deadlineDate).isBefore(dayjs())
          return (
            <div
              key={virtualItem.key}
              data-index={virtualItem.index}
              ref={rowVirtualizer.measureElement}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                transform: `translateY(${virtualItem.start}px)`,
                padding: '3px 0',
              }}
            >
              <CountdownCard
                task={task}
                accentColor={accentColor}
                expireBehavior={expireBehavior}
                isExpired={isExpiredTask}
                compactMode={compactMode}
              />
            </div>
          )
        })}
      </div>

      {/* Show more indicator */}
      {tasks.length > maxItems && (
        <div className="text-center py-2">
          <p className="text-2xs text-white/20">+{tasks.length - maxItems} more tasks</p>
        </div>
      )}
    </div>
  )
}
