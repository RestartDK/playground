import type { ComponentDefinition } from './types'

const registry = new Map<string, ComponentDefinition>()

export function registerComponent(def: ComponentDefinition) {
  registry.set(def.type, def)
}

export function getComponent(type: string) {
  return registry.get(type)
}

export function getAllComponents() {
  return Array.from(registry.values())
}
