import { getAllComponents } from './registry'
import { useCanvasStore } from './store'
import type { CanvasNode } from './types'
import type { CanvasMode } from '../App'

let idCounter = Date.now()
function uid() {
  return (++idCounter).toString(36)
}

interface Props {
  onClear: () => void
  mode: CanvasMode
  onModeChange: (mode: CanvasMode) => void
}

export function Toolbar({ onClear, mode, onModeChange }: Props) {
  const { addNode, state } = useCanvasStore()

  const components = getAllComponents()

  const handleAdd = (type: string) => {
    const def = components.find(c => c.type === type)
    if (!def) return

    const vp = state.viewport
    const cx = (window.innerWidth / 2 - vp.x) / vp.zoom
    const cy = (window.innerHeight / 2 - vp.y) / vp.zoom

    const node: CanvasNode = {
      id: uid(),
      type: def.type,
      x: cx - def.defaultWidth / 2,
      y: cy - def.defaultHeight / 2,
      width: def.defaultWidth,
      height: def.defaultHeight,
      params: { ...def.defaultParams },
    }
    addNode(node)
  }

  return (
    <div className="toolbar">
      <div className="toolbar-mode-toggle">
        <button
          className={`toolbar-mode-btn ${mode === 'select' ? 'active' : ''}`}
          onClick={() => onModeChange('select')}
          title="Select (S) — marquee & shift-click"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="2" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 2" />
          </svg>
        </button>
        <button
          className={`toolbar-mode-btn ${mode === 'drag' ? 'active' : ''}`}
          onClick={() => onModeChange('drag')}
          title="Drag (D) — move, resize & pan"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 1L13 8L8 9L6 14L3 1Z" fill="currentColor"/>
          </svg>
        </button>
        <button
          className={`toolbar-mode-btn ${mode === 'interact' ? 'active' : ''}`}
          onClick={() => onModeChange('interact')}
          title="Interact (H) — click components"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M7.5 1.5V7M7.5 7L5 9.5M7.5 7L10 4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 6C2.5 7 2 9 2.5 11C3 13 5 14.5 7.5 14.5C10 14.5 12 13 13 11C14 9 13.5 7 12 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
        </button>
      </div>
      <div className="toolbar-divider" />
      <span className="toolbar-title">Components</span>
      <div className="toolbar-items">
        {components.map(c => (
          <button key={c.type} className="toolbar-btn" onClick={() => handleAdd(c.type)}>
            + {c.label}
          </button>
        ))}
      </div>
      <div className="toolbar-divider" />
      <button className="toolbar-btn toolbar-btn-danger" onClick={onClear}>
        Clear All
      </button>
    </div>
  )
}
