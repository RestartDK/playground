export interface CanvasNode {
  id: string
  type: string
  x: number
  y: number
  width: number
  height: number
  params: Record<string, unknown>
}

export interface CanvasState {
  nodes: CanvasNode[]
  viewport: { x: number; y: number; zoom: number }
}

export interface ComponentDefinition {
  type: string
  label: string
  defaultWidth: number
  defaultHeight: number
  defaultParams: Record<string, unknown>
  dialConfig: Record<string, unknown>
  Component: React.ComponentType<{ params: Record<string, unknown> }>
}
