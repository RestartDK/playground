import { useDialKit } from 'dialkit'
import { useEffect, useRef } from 'react'
import type { CanvasNode } from './types'
import { getComponent } from './registry'
import type { DialConfig } from 'dialkit'

interface Props {
  node: CanvasNode
  onUpdate: (id: string, patch: Partial<CanvasNode>) => void
}

export function ParamEditor({ node, onUpdate }: Props) {
  const def = getComponent(node.type)
  if (!def) return null

  const seededConfig = seedConfig(def.dialConfig as DialConfig, node.params)

  return (
    <ParamEditorInner
      key={node.id}
      node={node}
      label={def.label}
      dialConfig={seededConfig}
      onUpdate={onUpdate}
    />
  )
}

function ParamEditorInner({ node, label, dialConfig, onUpdate }: {
  node: CanvasNode
  label: string
  dialConfig: DialConfig
  onUpdate: Props['onUpdate']
}) {
  const params = useDialKit(`${label} (${node.id})`, dialConfig)
  const prevSerialized = useRef('')

  useEffect(() => {
    const serialized = JSON.stringify(params)
    if (serialized === prevSerialized.current) return
    prevSerialized.current = serialized

    const merged = resolveParams(params as Record<string, unknown>)
    onUpdate(node.id, { params: merged })
  }, [params, node.id, onUpdate])

  return null
}

/**
 * Reconstructs a DialConfig using saved param values as defaults
 * while preserving the range/type metadata from the original config.
 */
function seedConfig(defConfig: DialConfig, savedParams: Record<string, unknown>): DialConfig {
  const result: DialConfig = {}

  for (const [key, configValue] of Object.entries(defConfig)) {
    const saved = savedParams[key]

    if (Array.isArray(configValue)) {
      const [, min, max, step] = configValue
      const val = typeof saved === 'number' ? saved : configValue[0]
      result[key] = step !== undefined ? [val, min, max, step] : [val, min, max]
      continue
    }

    if (configValue && typeof configValue === 'object' && !Array.isArray(configValue)) {
      const obj = configValue as Record<string, unknown>

      if (obj.type === 'spring' && saved && typeof saved === 'object') {
        result[key] = { ...obj, ...saved } as DialConfig[string]
        continue
      }
      if (obj.type === 'easing' && saved && typeof saved === 'object') {
        result[key] = { ...obj, ...saved } as DialConfig[string]
        continue
      }
      if (obj.type === 'select') {
        result[key] = saved !== undefined
          ? { ...obj, default: saved as string } as DialConfig[string]
          : configValue
        continue
      }
      if (obj.type === 'color') {
        result[key] = saved !== undefined
          ? { ...obj, default: saved as string } as DialConfig[string]
          : configValue
        continue
      }
      if (obj.type === 'text') {
        result[key] = saved !== undefined
          ? { ...obj, default: saved as string } as DialConfig[string]
          : configValue
        continue
      }
      if (obj.type === 'action') {
        result[key] = configValue
        continue
      }

      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        result[key] = seedConfig(obj as DialConfig, saved as Record<string, unknown>) as DialConfig[string]
      } else {
        result[key] = configValue
      }
      continue
    }

    if (saved !== undefined) {
      result[key] = saved as DialConfig[string]
    } else {
      result[key] = configValue
    }
  }

  return result
}

function resolveParams(obj: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      const nested = value as Record<string, unknown>
      if ('type' in nested && (nested.type === 'spring' || nested.type === 'easing')) {
        result[key] = value
      } else {
        result[key] = resolveParams(nested)
      }
    } else {
      result[key] = value
    }
  }
  return result
}
