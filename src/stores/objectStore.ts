import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { SpaceObject } from '../core/ObjectBase'
import { objectRegistry } from '../core/ObjectRegistry'
import { eventBus, SystemEvents } from '../core/EventBus'

export const useObjectStore = defineStore('objects', () => {
  // ============ 状态 ============
  const objects = ref<Map<string, SpaceObject>>(new Map())
  const selectedObjectId = ref<string | null>(null)
  const currentCentralBody = ref<string>('earth')

  // ============ 计算属性 ============
  const objectList = computed(() => Array.from(objects.value.values()))
  const objectCount = computed(() => objects.value.size)
  
  const selectedObject = computed(() => 
    selectedObjectId.value ? objects.value.get(selectedObjectId.value) || null : null
  )

  // 天体名称映射
  const centralBodyNames: Record<string, string> = {
    'earth': '🌍 地球',
    'moon': '🌙 月球',
    'mars': '🔴 火星',
    'sun': '☀️ 太阳',
    'venus': '🪐 金星',
    'jupiter': '🪐 木星',
  }

  // 对象类型名称映射
  const typeLabels: Record<string, string> = {
    'satellite': '卫星',
    'ground_station': '地面站',
    'aircraft': '飞机',
    'ship': '舰船',
    'missile': '导弹',
    'rocket': '火箭',
    'sensor': '传感器',
    'antenna': '天线',
    'receiver': '接收器',
    'transmitter': '发射器',
    'area_target': '区域目标',
    'celestial_body': '天体',
    'planet': '行星',
    'star': '恒星',
    'vehicle': '车辆',
    'submarine': '潜艇',
    'constellation': '星座',
    'coverage': '覆盖定义',
    'advanced_approach': '高级接近分析',
    'chain': '链路',
    'satellite_constellation': '卫星集群',
    'satellite_system': '卫星系统',
  }

  // 树形数据 - 按中心天体 → 对象类型分组
  const treeData = computed(() => {
    // 按中心天体分组
    const centralBodyGroups: Record<string, SpaceObject[]> = {}
    
    objectList.value.forEach(obj => {
      const centralBody = obj.metadata?.centralBody || currentCentralBody.value
      if (!centralBodyGroups[centralBody]) {
        centralBodyGroups[centralBody] = []
      }
      centralBodyGroups[centralBody].push(obj)
    })

    // 构建树形结构
    return Object.entries(centralBodyGroups).map(([centralBody, objs]) => {
      // 按类型再分组
      const typeGroups: Record<string, any[]> = {}
      
      objs.forEach(obj => {
        if (!typeGroups[obj.type]) {
          typeGroups[obj.type] = []
        }
        typeGroups[obj.type].push({
          id: obj.id,
          label: obj.name,
          type: obj.type,
          status: obj.status || '正常',
          position: obj.position,
          centralBody: centralBody
        })
      })

      // 构建类型子节点
      const typeChildren = Object.entries(typeGroups).map(([type, items]) => ({
        id: `${centralBody}-${type}`,
        label: `${typeLabels[type] || type} (${items.length})`,
        type: type,
        centralBody: centralBody,
        children: items
      }))

      return {
        id: `central-${centralBody}`,
        label: `${centralBodyNames[centralBody] || centralBody} (${objs.length})`,
        type: 'central_body',
        centralBody: centralBody,
        children: typeChildren
      }
    })
  })

  // ============ 增：创建对象 ============
  function createObject(type: string, options?: {
    name?: string
    position?: { longitude: number; latitude: number; altitude: number }
    metadata?: Record<string, any>
    status?: string
  }): SpaceObject {
    const metadata = {
      ...options?.metadata,
      centralBody: options?.metadata?.centralBody || currentCentralBody.value
    }
    
    const obj = objectRegistry.createObject(type, { ...options, metadata })
    objects.value.set(obj.id, obj)
    
    eventBus.emit(SystemEvents.OBJECT_CREATED, {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position,
      metadata: obj.metadata,
      status: obj.status
    })
    
    console.log(`[ObjectStore] 创建: ${obj.name} [${metadata.centralBody}]`)
    return obj
  }

  // ============ 删：删除对象 ============
  function deleteObject(id: string): boolean {
    const obj = objects.value.get(id)
    if (!obj) return false

    obj.children?.forEach(childId => deleteObject(childId))
    if (obj.parentId) {
      const parent = objects.value.get(obj.parentId)
      parent?.removeChild(id)
    }

    objects.value.delete(id)
    if (selectedObjectId.value === id) {
      selectedObjectId.value = null
    }

    eventBus.emit(SystemEvents.OBJECT_DELETED, id)
    console.log(`[ObjectStore] 删除: ${obj.name}`)
    return true
  }

  function removeObject(id: string): boolean {
    return deleteObject(id)
  }

  // ============ 改：更新对象 ============
  function updateObject(id: string, updates: {
    name?: string
    position?: { longitude: number; latitude: number; altitude: number }
    metadata?: Record<string, any>
    status?: string
  }): boolean {
    const obj = objects.value.get(id)
    if (!obj) return false

    if (updates.name) obj.name = updates.name
    if (updates.position) obj.position = { ...obj.position, ...updates.position }
    if (updates.metadata) obj.metadata = { ...obj.metadata, ...updates.metadata }
    if (updates.status) obj.status = updates.status
    obj.updatedAt = Date.now()

    eventBus.emit(SystemEvents.OBJECT_UPDATED, {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position,
      metadata: obj.metadata,
      status: obj.status
    })
    
    return true
  }

  // ============ 查 ============
  function getObject(id: string): SpaceObject | undefined {
    return objects.value.get(id)
  }

  function getObjectsByType(type: string): SpaceObject[] {
    return objectList.value.filter(obj => obj.type === type)
  }

  // ============ 选中 ============
  function selectObject(id: string | null): void {
    selectedObjectId.value = id
    const obj = id ? objects.value.get(id) : null
    
    eventBus.emit(SystemEvents.OBJECT_SELECTED, obj ? {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position
    } : null)
    
    if (obj) {
      eventBus.emit(SystemEvents.CESIUM_FLYTO, { id: obj.id, position: obj.position })
    }
  }

  // ============ 复制 ============
  function cloneObject(id: string, newName?: string): SpaceObject | null {
    const original = objects.value.get(id)
    if (!original) return null

    const cloned = new SpaceObject({
      type: original.type,
      name: newName || `${original.name}-副本`,
      position: { ...original.position },
      metadata: { ...original.metadata }
    })

    objects.value.set(cloned.id, cloned)
    
    eventBus.emit(SystemEvents.OBJECT_CREATED, {
      id: cloned.id,
      type: cloned.type,
      name: cloned.name,
      position: cloned.position,
      metadata: cloned.metadata,
      status: cloned.status
    })
    
    return cloned
  }

  // ============ 清空 ============
  function clearAll(): void {
    objects.value.clear()
    selectedObjectId.value = null
    eventBus.emit(SystemEvents.SCENE_CLEARED)
  }

  // ============ 初始化模拟数据 ============
  function initMockData(): void {
    if (objects.value.size > 0) return

    // 地球场景对象
    createObject('satellite', { name: 'FY-4A 气象卫星', position: { longitude: 105.0, latitude: 0, altitude: 35786000 }, metadata: { centralBody: 'earth', orbitType: 'GEO' } })
    createObject('satellite', { name: 'BeiDou-3 M1', position: { longitude: 120.0, latitude: 0, altitude: 21500000 }, metadata: { centralBody: 'earth', orbitType: 'MEO' } })
    createObject('satellite', { name: 'Sentinel-1A', position: { longitude: 45.0, latitude: 60.0, altitude: 693000 }, metadata: { centralBody: 'earth', orbitType: 'LEO' } })
    createObject('ground_station', { name: '北京测控站', position: { longitude: 116.4, latitude: 39.9, altitude: 50 }, metadata: { centralBody: 'earth' } })
    createObject('ground_station', { name: '西安卫星测控中心', position: { longitude: 108.9, latitude: 34.3, altitude: 400 }, metadata: { centralBody: 'earth' } })
    createObject('ship', { name: '远望3号测量船', position: { longitude: 130.0, latitude: -10.0, altitude: 0 }, metadata: { centralBody: 'earth' } })
    createObject('aircraft', { name: '侦察机-01', position: { longitude: 120.0, latitude: 25.0, altitude: 10000 }, metadata: { centralBody: 'earth' } })

    // 月球场景对象
    createObject('satellite', { name: '月球轨道器-1', position: { longitude: 30.0, latitude: 20.0, altitude: 100000 }, metadata: { centralBody: 'moon' } })

    // 火星场景对象
    createObject('satellite', { name: '火星探测器轨道器', position: { longitude: 0, latitude: 0, altitude: 400000 }, metadata: { centralBody: 'mars' } })

    console.log(`[ObjectStore] 初始化完成，共 ${objects.value.size} 个对象`)
  }

  function setCurrentCentralBody(centralBody: string): void {
    currentCentralBody.value = centralBody
  }

  function toJSON() {
    return objectList.value.map(obj => obj.toJSON())
  }

  function loadFromJSON(data: any[]) {
    clearAll()
    data.forEach(item => {
      const obj = SpaceObject.fromJSON(item)
      objects.value.set(obj.id, obj)
      eventBus.emit(SystemEvents.OBJECT_CREATED, {
        id: obj.id, type: obj.type, name: obj.name,
        position: obj.position, metadata: obj.metadata, status: obj.status
      })
    })
    eventBus.emit(SystemEvents.SCENE_LOADED, objectList.value)
  }

  return {
    objects, selectedObjectId, currentCentralBody,
    objectList, objectCount, selectedObject, treeData,
    createObject, deleteObject, removeObject, updateObject,
    getObject, getObjectsByType, selectObject, cloneObject,
    clearAll, initMockData, setCurrentCentralBody, toJSON, loadFromJSON,
  }
})
