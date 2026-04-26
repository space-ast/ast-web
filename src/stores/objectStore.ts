import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { SpaceObject } from '../core/ObjectBase'
import { objectRegistry } from '../core/ObjectRegistry'
import { eventBus, SystemEvents } from '../core/EventBus'

export const useObjectStore = defineStore('objects', () => {
  // ============ 状态 ============
  const objects = ref<Map<string, SpaceObject>>(new Map())
  const selectedObjectId = ref<string | null>(null)

  // ============ 计算属性 ============
  const objectList = computed(() => Array.from(objects.value.values()))
  const objectCount = computed(() => objects.value.size)
  
  const selectedObject = computed(() => 
    selectedObjectId.value ? objects.value.get(selectedObjectId.value) || null : null
  )

  // 按类型分组的对象
  const objectsByType = computed(() => {
    const grouped: Record<string, SpaceObject[]> = {}
    objectList.value.forEach(obj => {
      if (!grouped[obj.type]) grouped[obj.type] = []
      grouped[obj.type].push(obj)
    })
    return grouped
  })

  // 树形数据 - 给 ObjectTree 使用
  const treeData = computed(() => {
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

    const groups: Record<string, { id: string; label: string; type: string; children: any[] }> = {}
    
    objectList.value.forEach(obj => {
      const type = obj.type
      if (!groups[type]) {
        groups[type] = {
          id: `group-${type}`,
          label: `${typeLabels[type] || type}`,
          type: type,
          children: []
        }
      }
      groups[type].children.push({
        id: obj.id,
        label: obj.name,
        type: obj.type,
        status: obj.status || '正常',
        position: obj.position
      })
    })

    // 添加数量统计
    return Object.values(groups).map(group => ({
      ...group,
      label: `${group.label} (${group.children.length})`
    }))
  })

  // ============ 增：创建对象 ============
  function createObject(type: string, options?: {
    name?: string
    position?: { longitude: number; latitude: number; altitude: number }
    metadata?: Record<string, any>
    status?: string
  }): SpaceObject {
    const obj = objectRegistry.createObject(type, options)
    objects.value.set(obj.id, obj)
    
    // 发出创建事件 - Cesium 会监听并创建实体
    eventBus.emit(SystemEvents.OBJECT_CREATED, {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position,
      metadata: obj.metadata,
      status: obj.status
    })
    
    console.log(`[ObjectStore] 创建对象: ${obj.name} (${obj.type})`)
    return obj
  }

  // ============ 删：删除对象 ============
  function deleteObject(id: string): boolean {
    const obj = objects.value.get(id)
    if (!obj) return false

    // 递归删除子对象
    obj.children?.forEach(childId => deleteObject(childId))

    // 从父对象中移除
    if (obj.parentId) {
      const parent = objects.value.get(obj.parentId)
      parent?.removeChild(id)
    }

    // 从 Map 中删除
    objects.value.delete(id)

    // 清除选中状态
    if (selectedObjectId.value === id) {
      selectedObjectId.value = null
    }

    // 发出删除事件 - Cesium 会监听并删除实体
    eventBus.emit(SystemEvents.OBJECT_DELETED, id)
    
    console.log(`[ObjectStore] 删除对象: ${obj.name}`)
    return true
  }

  // 别名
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

    // 更新对象
    if (updates.name) obj.name = updates.name
    if (updates.position) obj.position = { ...obj.position, ...updates.position }
    if (updates.metadata) obj.metadata = { ...obj.metadata, ...updates.metadata }
    if (updates.status) obj.status = updates.status
    obj.updatedAt = Date.now()

    // 发出更新事件 - Cesium 会监听并更新实体
    eventBus.emit(SystemEvents.OBJECT_UPDATED, {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position,
      metadata: obj.metadata,
      status: obj.status
    })
    
    console.log(`[ObjectStore] 更新对象: ${obj.name}`)
    return true
  }

  // ============ 查：查询对象 ============
  function getObject(id: string): SpaceObject | undefined {
    return objects.value.get(id)
  }

  function getObjectsByType(type: string): SpaceObject[] {
    return objectList.value.filter(obj => obj.type === type)
  }

  // ============ 选中对象 ============
  function selectObject(id: string | null): void {
    selectedObjectId.value = id
    
    const obj = id ? objects.value.get(id) : null
    
    // 发出选中事件 - Cesium 会监听并高亮实体
    eventBus.emit(SystemEvents.OBJECT_SELECTED, obj ? {
      id: obj.id,
      type: obj.type,
      name: obj.name,
      position: obj.position
    } : null)
    
    if (obj) {
      // 发出飞行事件
      eventBus.emit(SystemEvents.CESIUM_FLYTO, {
        id: obj.id,
        position: obj.position
      })
    }
  }

  // ============ 复制对象 ============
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
    
    console.log(`[ObjectStore] 复制对象: ${cloned.name}`)
    return cloned
  }

  // ============ 清空场景 ============
  function clearAll(): void {
    objects.value.clear()
    selectedObjectId.value = null
    
    eventBus.emit(SystemEvents.SCENE_CLEARED)
    console.log(`[ObjectStore] 清空场景`)
  }

  // ============ 初始化模拟数据 ============
  function initMockData(): void {
    if (objects.value.size > 0) return

    // 卫星
    createObject('satellite', { name: 'FY-4A 气象卫星', position: { longitude: 105.0, latitude: 0, altitude: 35786000 }, metadata: { orbitType: 'GEO' } })
    createObject('satellite', { name: 'BeiDou-3 M1', position: { longitude: 120.0, latitude: 0, altitude: 21500000 }, metadata: { orbitType: 'MEO' } })
    createObject('satellite', { name: 'Sentinel-1A', position: { longitude: 45.0, latitude: 60.0, altitude: 693000 }, metadata: { orbitType: 'LEO' } })

    // 地面站
    createObject('ground_station', { name: '北京测控站', position: { longitude: 116.4, latitude: 39.9, altitude: 50 } })
    createObject('ground_station', { name: '西安卫星测控中心', position: { longitude: 108.9, latitude: 34.3, altitude: 400 } })
    createObject('ground_station', { name: '喀什测控站', position: { longitude: 75.9, latitude: 39.5, altitude: 1300 } })

    // 舰船
    createObject('ship', { name: '远望3号测量船', position: { longitude: 130.0, latitude: -10.0, altitude: 0 } })
    createObject('ship', { name: '远望5号测量船', position: { longitude: 160.0, latitude: 5.0, altitude: 0 } })

    // 飞机
    createObject('aircraft', { name: '侦察机-01', position: { longitude: 120.0, latitude: 25.0, altitude: 10000 } })

    // 导弹
    createObject('missile', { name: '测试导弹-A', position: { longitude: 110.0, latitude: 35.0, altitude: 0 }, status: '未启动' })

    // 区域目标
    createObject('area_target', { name: '南海观测区', position: { longitude: 115.0, latitude: 15.0, altitude: 0 } })

    // 传感器
    createObject('sensor', { name: '光学传感器-1', position: { longitude: 0, latitude: 0, altitude: 0 } })
    createObject('sensor', { name: 'SAR传感器-1', position: { longitude: 0, latitude: 0, altitude: 0 } })

    // 天线
    createObject('antenna', { name: 'X波段天线-1', position: { longitude: 0, latitude: 0, altitude: 0 } })

    console.log(`[ObjectStore] 初始化完成，共 ${objects.value.size} 个对象`)
  }

  // ============ 导出数据 ============
  function toJSON() {
    return objectList.value.map(obj => obj.toJSON())
  }

  // ============ 导入数据 ============
  function loadFromJSON(data: any[]) {
    clearAll()
    data.forEach(item => {
      const obj = SpaceObject.fromJSON(item)
      objects.value.set(obj.id, obj)
      eventBus.emit(SystemEvents.OBJECT_CREATED, {
        id: obj.id,
        type: obj.type,
        name: obj.name,
        position: obj.position,
        metadata: obj.metadata,
        status: obj.status
      })
    })
    eventBus.emit(SystemEvents.SCENE_LOADED, objectList.value)
  }

  return {
    // 状态
    objects,
    selectedObjectId,
    
    // 计算属性
    objectList,
    objectCount,
    selectedObject,
    objectsByType,
    treeData,
    
    // 方法
    createObject,
    deleteObject,
    removeObject,
    updateObject,
    getObject,
    getObjectsByType,
    selectObject,
    cloneObject,
    clearAll,
    initMockData,
    toJSON,
    loadFromJSON,
  }
})
