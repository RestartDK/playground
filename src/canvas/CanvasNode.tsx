import { useRef, useCallback, type PointerEvent as ReactPointerEvent } from 'react'
import type { CanvasNode as CanvasNodeType } from './types'
import { getComponent } from './registry'
import type { CanvasMode } from '../App'

interface Props {
  node: CanvasNodeType
  zoom: number
  selected: boolean
  multiSelected: boolean
  mode: CanvasMode
  onSelect: (id: string, shiftKey: boolean) => void
  onUpdate: (id: string, patch: Partial<CanvasNodeType>) => void
  onRemove: (id: string) => void
}

export function CanvasNodeView({ node, zoom, selected, multiSelected, mode, onSelect, onUpdate, onRemove }: Props) {
  const dragRef = useRef<{ startX: number; startY: number; nodeX: number; nodeY: number } | null>(null)
  const resizeRef = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null)

  const def = getComponent(node.type)
  if (!def) return null

  const isDrag = mode === 'drag'
  const isSelect = mode === 'select'
  const isInteract = mode === 'interact'
  const showControls = selected && isDrag && !multiSelected

  const handlePointerDown = useCallback((e: ReactPointerEvent) => {
    if (isInteract) return

    if (isSelect) {
      e.stopPropagation()
      onSelect(node.id, e.shiftKey)
      return
    }

    if (isDrag) {
      if ((e.target as HTMLElement).dataset.resize) return
      e.stopPropagation()
      onSelect(node.id, e.shiftKey)
      dragRef.current = { startX: e.clientX, startY: e.clientY, nodeX: node.x, nodeY: node.y }
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
  }, [isInteract, isSelect, isDrag, node.id, node.x, node.y, onSelect])

  const handlePointerMove = useCallback((e: ReactPointerEvent) => {
    if (dragRef.current) {
      const dx = (e.clientX - dragRef.current.startX) / zoom
      const dy = (e.clientY - dragRef.current.startY) / zoom
      onUpdate(node.id, {
        x: dragRef.current.nodeX + dx,
        y: dragRef.current.nodeY + dy,
      })
    }
    if (resizeRef.current) {
      const dx = (e.clientX - resizeRef.current.startX) / zoom
      const dy = (e.clientY - resizeRef.current.startY) / zoom
      onUpdate(node.id, {
        width: Math.max(40, resizeRef.current.startW + dx),
        height: Math.max(40, resizeRef.current.startH + dy),
      })
    }
  }, [node.id, zoom, onUpdate])

  const handlePointerUp = useCallback(() => {
    dragRef.current = null
    resizeRef.current = null
  }, [])

  const handleResizeStart = useCallback((e: ReactPointerEvent) => {
    e.stopPropagation()
    onSelect(node.id, false)
    resizeRef.current = { startX: e.clientX, startY: e.clientY, startW: node.width, startH: node.height }
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }, [node.id, node.width, node.height, onSelect])

  const modeClass = isInteract ? 'mode-interact' : isSelect ? 'mode-select' : 'mode-drag'

  return (
    <div
      className={`canvas-node ${selected ? 'selected' : ''} ${modeClass}`}
      style={{
        transform: `translate(${node.x}px, ${node.y}px)`,
        width: node.width,
        height: node.height,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div className={`canvas-node-content ${isInteract ? 'interactive' : 'locked'}`}>
        <def.Component params={node.params} />
      </div>

      {showControls && (
        <>
          <button
            className="canvas-node-delete"
            onClick={(e) => { e.stopPropagation(); onRemove(node.id) }}
            title="Delete"
          >
            ×
          </button>
          <div
            className="canvas-node-resize"
            data-resize="true"
            onPointerDown={handleResizeStart}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          />
        </>
      )}
    </div>
  )
}
