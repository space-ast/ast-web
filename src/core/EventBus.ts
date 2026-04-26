// 事件类型定义
export enum SystemEvents {
  // 对象生命周期事件
  OBJECT_CREATED = 'object:created',
  OBJECT_DELETED = 'object:deleted',
  OBJECT_UPDATED = 'object:updated',
  OBJECT_SELECTED = 'object:selected',
  OBJECT_CLONED = 'object:cloned',
  
  // 场景事件
  SCENE_CLEARED = 'scene:cleared',
  SCENE_LOADED = 'scene:loaded',
  
  // Cesium 相关
  CESIUM_READY = 'cesium:ready',
  CESIUM_FLYTO = 'cesium:flyto',
  CESIUM_HIGHLIGHT = 'cesium:highlight',
  
  // UI 事件
  AI_INSERT = 'ai:insert',
}

// 事件数据类型
export interface ObjectEventData {
  id: string
  type: string
  name: string
  position: { longitude: number; latitude: number; altitude: number }
  metadata?: Record<string, any>
  status?: string
}

// 简单的事件总线实现
type EventCallback = (data: any) => void

class EventBusClass {
  private listeners: Map<string, Set<EventCallback>> = new Map()

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  off(event: string, callback?: EventCallback): void {
    if (!callback) {
      this.listeners.delete(event)
    } else {
      this.listeners.get(event)?.delete(callback)
    }
  }

  emit(event: string, data?: any): void {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(data)
      } catch (err) {
        console.error(`EventBus error [${event}]:`, err)
      }
    })
  }

  // 一次性监听
  once(event: string, callback: EventCallback): void {
    const wrapper = (data: any) => {
      this.off(event, wrapper)
      callback(data)
    }
    this.on(event, wrapper)
  }
}

export const eventBus = new EventBusClass()
export default eventBus
