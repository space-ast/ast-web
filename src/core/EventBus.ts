/**
 * 事件总线 - 组件间松耦合通信
 */
type EventCallback = (...args: any[]) => void

class EventBus {
  private events: Map<string, EventCallback[]> = new Map()

  on(event: string, callback: EventCallback): () => void {
    if (!this.events.has(event)) {
      this.events.set(event, [])
    }
    this.events.get(event)!.push(callback)
    return () => this.off(event, callback)
  }

  once(event: string, callback: EventCallback): void {
    const wrapper = (...args: any[]) => {
      callback(...args)
      this.off(event, wrapper)
    }
    this.on(event, wrapper)
  }

  off(event: string, callback: EventCallback): void {
    const callbacks = this.events.get(event)
    if (callbacks) {
      const index = callbacks.indexOf(callback)
      if (index > -1) callbacks.splice(index, 1)
    }
  }

  emit(event: string, ...args: any[]): void {
    const callbacks = this.events.get(event)
    if (callbacks) callbacks.forEach(callback => callback(...args))
  }

  clear(): void {
    this.events.clear()
  }
}

export const eventBus = new EventBus()

export const SystemEvents = {
  OBJECT_CREATED: 'object:created',
  OBJECT_UPDATED: 'object:updated',
  OBJECT_DELETED: 'object:deleted',
  OBJECT_SELECTED: 'object:selected',
  OBJECT_CLONED: 'object:cloned',
  TREE_NODE_CLICK: 'tree:nodeClick',
  TREE_NODE_RIGHT_CLICK: 'tree:nodeRightClick',
  CESIUM_FLYTO: 'cesium:flyTo',
  CESIUM_ENTITY_ADD: 'cesium:entityAdd',
  CESIUM_ENTITY_REMOVE: 'cesium:entityRemove',
  CESIUM_ENTITY_UPDATE: 'cesium:entityUpdate',
  PANEL_OPEN: 'panel:open',
  PANEL_CLOSE: 'panel:close',
  AI_INSERT: 'ai:insert',
  SCENE_LOADED: 'scene:loaded',
  SCENE_CLEARED: 'scene:cleared',
} as const

export default eventBus
