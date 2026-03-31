import { useState, useCallback, useEffect, useRef } from 'react'
import { DialRoot } from 'dialkit'
import 'dialkit/styles.css'
import './components/sample-components'
import { InfiniteCanvas } from './canvas/InfiniteCanvas'
import { Toolbar } from './canvas/Toolbar'
import { ParamEditor } from './canvas/ParamEditor'
import { useCanvasStore } from './canvas/store'
import type { CanvasNode } from './canvas/types'
import './App.css'

export type CanvasMode = 'select' | 'drag' | 'interact'

let idCounter = Date.now()
function uid() {
  return (++idCounter).toString(36)
}

function App() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [mode, setMode] = useState<CanvasMode>('drag')
  const { state, addNode, addNodes, updateNode, removeNodes, clearCanvas } = useCanvasStore()
  const clipboard = useRef<CanvasNode[]>([])

  const selectedNodes = state.nodes.filter(n => selectedIds.has(n.id))
  const singleSelected = selectedNodes.length === 1 ? selectedNodes[0] : null

  const handleSelect = useCallback((ids: Set<string>) => {
    setSelectedIds(ids)
  }, [])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 's' && !e.metaKey && !e.ctrlKey) setMode('select')
      if (e.key === 'd' && !e.metaKey && !e.ctrlKey) setMode('drag')
      if (e.key === 'h' || e.key === 'H') setMode('interact')

      if ((e.metaKey || e.ctrlKey) && e.key === 'a' && mode === 'select') {
        e.preventDefault()
        setSelectedIds(new Set(state.nodes.map(n => n.id)))
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'c' && selectedNodes.length > 0) {
        clipboard.current = structuredClone(selectedNodes)
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'v' && clipboard.current.length > 0) {
        e.preventDefault()
        const sources = clipboard.current
        const vp = state.viewport
        const cx = (window.innerWidth / 2 - vp.x) / vp.zoom
        const cy = (window.innerHeight / 2 - vp.y) / vp.zoom

        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
        for (const s of sources) {
          minX = Math.min(minX, s.x)
          minY = Math.min(minY, s.y)
          maxX = Math.max(maxX, s.x + s.width)
          maxY = Math.max(maxY, s.y + s.height)
        }
        const groupCx = (minX + maxX) / 2
        const groupCy = (minY + maxY) / 2

        const newIds = new Set<string>()
        const newNodes: CanvasNode[] = sources.map(src => {
          const id = uid()
          newIds.add(id)
          return {
            ...structuredClone(src),
            id,
            x: cx + (src.x - groupCx),
            y: cy + (src.y - groupCy),
          }
        })

        addNodes(newNodes)
        setSelectedIds(newIds)
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.size > 0 && (mode === 'select' || mode === 'drag')) {
        removeNodes(selectedIds)
        setSelectedIds(new Set())
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [selectedNodes, selectedIds, state.nodes, state.viewport, addNode, addNodes, removeNodes, mode])

  return (
    <>
      <div className="app">
        <InfiniteCanvas selectedIds={selectedIds} onSelect={handleSelect} mode={mode} />
      </div>
      <Toolbar onClear={clearCanvas} mode={mode} onModeChange={setMode} />
      {singleSelected && (
        <ParamEditor node={singleSelected} onUpdate={updateNode} />
      )}
      <DialRoot position="top-right" />
    </>
  )
}

export default App
