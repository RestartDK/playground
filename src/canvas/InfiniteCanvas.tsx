import { useRef, useCallback, useState, useEffect, type PointerEvent as ReactPointerEvent } from 'react'
import { useCanvasStore } from './store'
import { CanvasNodeView } from './CanvasNode'
import type { CanvasNode } from './types'
import type { CanvasMode } from '../App'

interface Marquee {
  startX: number
  startY: number
  currentX: number
  currentY: number
}

interface Props {
  selectedIds: Set<string>
  onSelect: (ids: Set<string>) => void
  mode: CanvasMode
}

const MIN_ZOOM = 0.1
const MAX_ZOOM = 5

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

export function InfiniteCanvas({ selectedIds, onSelect, mode }: Props) {
  const { state, updateNode, removeNode, setViewport, moveNodes } = useCanvasStore()
  const { viewport, nodes } = state
  const panRef = useRef<{ startX: number; startY: number; vpX: number; vpY: number } | null>(null)
  const [isPanning, setIsPanning] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [marquee, setMarquee] = useState<Marquee | null>(null)
  const marqueeRef = useRef<Marquee | null>(null)

  const viewportRef = useRef(viewport)
  viewportRef.current = viewport

  const setViewportRef = useRef(setViewport)
  setViewportRef.current = setViewport

  const nodesRef = useRef(nodes)
  nodesRef.current = nodes

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault()

      const vp = viewportRef.current
      const setVp = setViewportRef.current
      const isPinch = e.ctrlKey

      if (isPinch) {
        const rect = el.getBoundingClientRect()
        const mx = e.clientX - rect.left
        const my = e.clientY - rect.top

        const zoomFactor = Math.exp(-e.deltaY * 0.01)
        const nextZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, vp.zoom * zoomFactor))

        const wx = (mx - vp.x) / vp.zoom
        const wy = (my - vp.y) / vp.zoom

        setVp({
          x: mx - wx * nextZoom,
          y: my - wy * nextZoom,
          zoom: nextZoom,
        })
      } else {
        setVp({
          ...vp,
          x: vp.x - e.deltaX,
          y: vp.y - e.deltaY,
        })
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const handleBackgroundDown = useCallback((e: ReactPointerEvent) => {
    if (e.target !== e.currentTarget) return

    if (mode === 'select' && e.button === 0) {
      marqueeRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        currentX: e.clientX,
        currentY: e.clientY,
      }
      setMarquee(marqueeRef.current)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      if (!e.shiftKey) onSelect(new Set())
      return
    }

    if (!e.shiftKey) onSelect(new Set())

    if (mode === 'drag' && (e.button === 0 || e.button === 1)) {
      panRef.current = { startX: e.clientX, startY: e.clientY, vpX: viewport.x, vpY: viewport.y }
      setIsPanning(true)
      ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    }
  }, [viewport, onSelect, mode])

  const handleBackgroundMove = useCallback((e: ReactPointerEvent) => {
    if (marqueeRef.current) {
      marqueeRef.current = {
        ...marqueeRef.current,
        currentX: e.clientX,
        currentY: e.clientY,
      }
      setMarquee({ ...marqueeRef.current })
      return
    }
    if (!panRef.current) return
    const dx = e.clientX - panRef.current.startX
    const dy = e.clientY - panRef.current.startY
    setViewport({
      ...viewport,
      x: panRef.current.vpX + dx,
      y: panRef.current.vpY + dy,
    })
  }, [viewport, setViewport])

  const handleBackgroundUp = useCallback((e: ReactPointerEvent) => {
    if (marqueeRef.current) {
      const m = marqueeRef.current
      const vp = viewportRef.current
      const allNodes = nodesRef.current

      const screenLeft = Math.min(m.startX, m.currentX)
      const screenTop = Math.min(m.startY, m.currentY)
      const screenRight = Math.max(m.startX, m.currentX)
      const screenBottom = Math.max(m.startY, m.currentY)

      const el = containerRef.current!
      const rect = el.getBoundingClientRect()

      const canvasLeft = (screenLeft - rect.left - vp.x) / vp.zoom
      const canvasTop = (screenTop - rect.top - vp.y) / vp.zoom
      const canvasRight = (screenRight - rect.left - vp.x) / vp.zoom
      const canvasBottom = (screenBottom - rect.top - vp.y) / vp.zoom

      const mw = canvasRight - canvasLeft
      const mh = canvasBottom - canvasTop

      if (mw > 3 || mh > 3) {
        const hits = e.shiftKey ? new Set(selectedIds) : new Set<string>()
        for (const node of allNodes) {
          if (rectsOverlap(canvasLeft, canvasTop, mw, mh, node.x, node.y, node.width, node.height)) {
            hits.add(node.id)
          }
        }
        onSelect(hits)
      }

      marqueeRef.current = null
      setMarquee(null)
      return
    }
    panRef.current = null
    setIsPanning(false)
  }, [onSelect, selectedIds])

  const handleNodeSelect = useCallback((id: string, shiftKey: boolean) => {
    if (shiftKey) {
      const next = new Set(selectedIds)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      onSelect(next)
    } else if (!selectedIds.has(id)) {
      onSelect(new Set([id]))
    }
  }, [selectedIds, onSelect])

  const handleNodeUpdate = useCallback((id: string, patch: Partial<CanvasNode>) => {
    if (selectedIds.has(id) && selectedIds.size > 1 && ('x' in patch || 'y' in patch)) {
      const node = nodes.find(n => n.id === id)
      if (node) {
        const dx = (patch.x ?? node.x) - node.x
        const dy = (patch.y ?? node.y) - node.y
        if (dx !== 0 || dy !== 0) {
          moveNodes(selectedIds, dx, dy)
          return
        }
      }
    }
    updateNode(id, patch)
  }, [selectedIds, nodes, updateNode, moveNodes])

  const marqueeStyle = marquee ? (() => {
    const left = Math.min(marquee.startX, marquee.currentX)
    const top = Math.min(marquee.startY, marquee.currentY)
    const width = Math.abs(marquee.currentX - marquee.startX)
    const height = Math.abs(marquee.currentY - marquee.startY)
    return { left, top, width, height } as const
  })() : null

  return (
    <div
      ref={containerRef}
      className={`infinite-canvas mode-${mode} ${isPanning ? 'panning' : ''} ${marquee ? 'marquee-active' : ''}`}
      onPointerDown={handleBackgroundDown}
      onPointerMove={handleBackgroundMove}
      onPointerUp={handleBackgroundUp}
    >
      <div className="canvas-grid" style={{ backgroundPosition: `${viewport.x}px ${viewport.y}px`, backgroundSize: `${20 * viewport.zoom}px ${20 * viewport.zoom}px` }} />

      <div
        className="canvas-layer"
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        }}
      >
        {nodes.map(node => (
          <CanvasNodeView
            key={node.id}
            node={node}
            zoom={viewport.zoom}
            selected={selectedIds.has(node.id)}
            multiSelected={selectedIds.size > 1}
            mode={mode}
            onSelect={handleNodeSelect}
            onUpdate={handleNodeUpdate}
            onRemove={removeNode}
          />
        ))}
      </div>

      {marqueeStyle && (
        <div className="canvas-marquee" style={marqueeStyle} />
      )}

      <div className="canvas-zoom-indicator">
        {Math.round(viewport.zoom * 100)}%
      </div>
    </div>
  )
}
