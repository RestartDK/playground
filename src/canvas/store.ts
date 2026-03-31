import { useSyncExternalStore, useCallback } from 'react'
import type { CanvasNode, CanvasState } from './types'

const STORAGE_KEY = 'playground-canvas'

const defaultState: CanvasState = {
  nodes: [],
  viewport: { x: 0, y: 0, zoom: 1 },
}

function loadState(): CanvasState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as CanvasState
  } catch { /* ignore */ }
  return defaultState
}

let state = loadState()
const listeners = new Set<() => void>()

function notify() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  for (const l of listeners) l()
}

function setState(next: CanvasState) {
  state = next
  notify()
}

function getSnapshot() {
  return state
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useCanvasStore() {
  const snap = useSyncExternalStore(subscribe, getSnapshot)

  const addNode = useCallback((node: CanvasNode) => {
    setState({ ...state, nodes: [...state.nodes, node] })
  }, [])

  const addNodes = useCallback((nodes: CanvasNode[]) => {
    setState({ ...state, nodes: [...state.nodes, ...nodes] })
  }, [])

  const updateNode = useCallback((id: string, patch: Partial<CanvasNode>) => {
    setState({
      ...state,
      nodes: state.nodes.map(n => n.id === id ? { ...n, ...patch } : n),
    })
  }, [])

  const updateNodes = useCallback((ids: Set<string>, patch: Partial<CanvasNode>) => {
    setState({
      ...state,
      nodes: state.nodes.map(n => ids.has(n.id) ? { ...n, ...patch } : n),
    })
  }, [])

  const moveNodes = useCallback((ids: Set<string>, dx: number, dy: number) => {
    setState({
      ...state,
      nodes: state.nodes.map(n =>
        ids.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n
      ),
    })
  }, [])

  const removeNode = useCallback((id: string) => {
    setState({ ...state, nodes: state.nodes.filter(n => n.id !== id) })
  }, [])

  const removeNodes = useCallback((ids: Set<string>) => {
    setState({ ...state, nodes: state.nodes.filter(n => !ids.has(n.id)) })
  }, [])

  const setViewport = useCallback((viewport: CanvasState['viewport']) => {
    setState({ ...state, viewport })
  }, [])

  const clearCanvas = useCallback(() => {
    setState(defaultState)
  }, [])

  return {
    state: snap,
    addNode, addNodes,
    updateNode, updateNodes, moveNodes,
    removeNode, removeNodes,
    setViewport, clearCanvas,
  }
}
