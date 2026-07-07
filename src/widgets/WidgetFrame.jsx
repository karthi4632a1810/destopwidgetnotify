import React, { useState } from 'react'
import WidgetContextMenu from './WidgetContextMenu'

export default function WidgetFrame({
  widget,
  onUpdateWidget,
  compactMode,
  onToggleCompact,
  children,
}) {
  const [contextMenu, setContextMenu] = useState({ x: 0, y: 0, visible: false })

  const handleContextMenu = (e) => {
    e.preventDefault()
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      visible: true,
    })
  }

  const handleToggleAlwaysOnTop = () => {
    const next = !widget.alwaysOnTop
    onUpdateWidget({ alwaysOnTop: next })
    window.widgetAPI.widget.setAlwaysOnTop(widget.id, next)
  }

  const handleToggleClickThrough = () => {
    const next = !widget.clickThrough
    onUpdateWidget({ clickThrough: next })
    window.widgetAPI.widget.setClickThrough(widget.id, next)
  }

  const handleToggleLockPosition = () => {
    const next = !widget.lockPosition
    onUpdateWidget({ lockPosition: next })
    // If locked, we can disable resizable/movable in the main process
    // but in renderer we just store the flag
  }

  const handleOpacityChange = (value) => {
    onUpdateWidget({ opacity: value })
    window.widgetAPI.widget.setOpacity(widget.id, value)
  }

  return (
    <div
      className="w-full h-full select-none"
      onContextMenu={handleContextMenu}
    >
      {children}

      <WidgetContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        visible={contextMenu.visible}
        onClose={() => setContextMenu((prev) => ({ ...prev, visible: false }))}
        widget={widget}
        compactMode={compactMode}
        onToggleCompact={onToggleCompact}
        alwaysOnTop={widget.alwaysOnTop}
        onToggleAlwaysOnTop={handleToggleAlwaysOnTop}
        clickThrough={widget.clickThrough}
        onToggleClickThrough={handleToggleClickThrough}
        lockPosition={widget.lockPosition}
        onToggleLockPosition={handleToggleLockPosition}
        onOpacityChange={handleOpacityChange}
      />
    </div>
  )
}
