const { v4: uuidv4 } = require('uuid')
const { getDb } = require('./db')

// ─── Prepared Statements (lazily initialized) ─────────────────────────────────

let stmts = null

function getStmts() {
  if (stmts) return stmts
  const db = getDb()

  stmts = {
    getAll:    db.prepare('SELECT * FROM widgets ORDER BY created_at DESC'),
    getAllActive: db.prepare('SELECT * FROM widgets WHERE is_active = 1 ORDER BY created_at DESC'),
    getById:   db.prepare('SELECT * FROM widgets WHERE id = ?'),
    insert:    db.prepare(`
      INSERT INTO widgets
        (id, name, csv_path, column_mapping, date_format, position_x, position_y,
         width, height, opacity, theme, accent_color, always_on_top, click_through,
         lock_position, hide_title, compact_mode, is_active, sound_id,
         max_visible_items, expire_behavior, created_at, updated_at)
      VALUES
        (@id, @name, @csv_path, @column_mapping, @date_format, @position_x, @position_y,
         @width, @height, @opacity, @theme, @accent_color, @always_on_top, @click_through,
         @lock_position, @hide_title, @compact_mode, @is_active, @sound_id,
         @max_visible_items, @expire_behavior, @created_at, @updated_at)
    `),
    update:    db.prepare(`
      UPDATE widgets SET
        name = @name, csv_path = @csv_path, column_mapping = @column_mapping,
        date_format = @date_format, opacity = @opacity, theme = @theme,
        accent_color = @accent_color, always_on_top = @always_on_top,
        click_through = @click_through, lock_position = @lock_position,
        hide_title = @hide_title, compact_mode = @compact_mode,
        is_active = @is_active, sound_id = @sound_id,
        max_visible_items = @max_visible_items, expire_behavior = @expire_behavior,
        updated_at = @updated_at
      WHERE id = @id
    `),
    updateBounds: db.prepare(`
      UPDATE widgets SET position_x = @x, position_y = @y, width = @w, height = @h, updated_at = @updated_at
      WHERE id = @id
    `),
    delete:   db.prepare('DELETE FROM widgets WHERE id = ?'),
    setActive: db.prepare('UPDATE widgets SET is_active = ?, updated_at = ? WHERE id = ?'),
  }

  return stmts
}

// ─── Repository Functions ─────────────────────────────────────────────────────

function getAllWidgets() {
  return getStmts().getAll.all().map(deserialize)
}

function getAllActiveWidgets() {
  return getStmts().getAllActive.all().map(deserialize)
}

function getWidgetById(id) {
  const row = getStmts().getById.get(id)
  return row ? deserialize(row) : null
}

function createWidget(data) {
  const now = new Date().toISOString()
  const widget = {
    id:                uuidv4(),
    name:              data.name,
    csv_path:          data.csvPath,
    column_mapping:    JSON.stringify(data.columnMapping || {}),
    date_format:       data.dateFormat || 'auto',
    position_x:        data.positionX ?? 100,
    position_y:        data.positionY ?? 100,
    width:             data.width ?? 320,
    height:            data.height ?? 480,
    opacity:           data.opacity ?? 0.92,
    theme:             data.theme ?? 'dark',
    accent_color:      data.accentColor ?? '#6366f1',
    always_on_top:     data.alwaysOnTop !== false ? 1 : 0,
    click_through:     data.clickThrough ? 1 : 0,
    lock_position:     data.lockPosition ? 1 : 0,
    hide_title:        data.hideTitle ? 1 : 0,
    compact_mode:      data.compactMode ? 1 : 0,
    is_active:         1,
    sound_id:          data.soundId ?? null,
    max_visible_items: data.maxVisibleItems ?? 10,
    expire_behavior:   data.expireBehavior ?? 'expired',
    created_at:        now,
    updated_at:        now,
  }
  getStmts().insert.run(widget)
  return deserialize(getStmts().getById.get(widget.id))
}

function updateWidget(id, data) {
  const existing = getWidgetById(id)
  if (!existing) throw new Error(`Widget not found: ${id}`)

  const updated = {
    id,
    name:              data.name              ?? existing.name,
    csv_path:          data.csvPath           ?? existing.csvPath,
    column_mapping:    JSON.stringify(data.columnMapping ?? existing.columnMapping),
    date_format:       data.dateFormat        ?? existing.dateFormat,
    opacity:           data.opacity           ?? existing.opacity,
    theme:             data.theme             ?? existing.theme,
    accent_color:      data.accentColor       ?? existing.accentColor,
    always_on_top:     data.alwaysOnTop !== undefined ? (data.alwaysOnTop ? 1 : 0) : existing.alwaysOnTop ? 1 : 0,
    click_through:     data.clickThrough !== undefined ? (data.clickThrough ? 1 : 0) : existing.clickThrough ? 1 : 0,
    lock_position:     data.lockPosition !== undefined ? (data.lockPosition ? 1 : 0) : existing.lockPosition ? 1 : 0,
    hide_title:        data.hideTitle !== undefined ? (data.hideTitle ? 1 : 0) : existing.hideTitle ? 1 : 0,
    compact_mode:      data.compactMode !== undefined ? (data.compactMode ? 1 : 0) : existing.compactMode ? 1 : 0,
    is_active:         data.isActive !== undefined ? (data.isActive ? 1 : 0) : existing.isActive ? 1 : 0,
    sound_id:          data.soundId !== undefined ? data.soundId : existing.soundId,
    max_visible_items: data.maxVisibleItems ?? existing.maxVisibleItems,
    expire_behavior:   data.expireBehavior   ?? existing.expireBehavior,
    updated_at:        new Date().toISOString(),
  }
  getStmts().update.run(updated)
  return deserialize(getStmts().getById.get(id))
}

function updateWidgetBounds(id, bounds) {
  getStmts().updateBounds.run({
    id,
    x: bounds.x,
    y: bounds.y,
    w: bounds.width,
    h: bounds.height,
    updated_at: new Date().toISOString(),
  })
}

function deleteWidget(id) {
  getStmts().delete.run(id)
}

function setWidgetActive(id, isActive) {
  getStmts().setActive.run(isActive ? 1 : 0, new Date().toISOString(), id)
}

// ─── Deserializer ─────────────────────────────────────────────────────────────

function deserialize(row) {
  return {
    id:              row.id,
    name:            row.name,
    csvPath:         row.csv_path,
    columnMapping:   JSON.parse(row.column_mapping || '{}'),
    dateFormat:      row.date_format,
    positionX:       row.position_x,
    positionY:       row.position_y,
    width:           row.width,
    height:          row.height,
    opacity:         row.opacity,
    theme:           row.theme,
    accentColor:     row.accent_color,
    alwaysOnTop:     row.always_on_top === 1,
    clickThrough:    row.click_through === 1,
    lockPosition:    row.lock_position === 1,
    hideTitle:       row.hide_title === 1,
    compactMode:     row.compact_mode === 1,
    isActive:        row.is_active === 1,
    soundId:         row.sound_id,
    maxVisibleItems: row.max_visible_items,
    expireBehavior:  row.expire_behavior,
    createdAt:       row.created_at,
    updatedAt:       row.updated_at,
  }
}

module.exports = {
  getAllWidgets,
  getAllActiveWidgets,
  getWidgetById,
  createWidget,
  updateWidget,
  updateWidgetBounds,
  deleteWidget,
  setWidgetActive,
}
