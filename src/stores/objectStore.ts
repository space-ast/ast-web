import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SpaceObjectOptions, SpaceObjectBase } from '../core/ObjectBase'
import { SpaceObject } from '../core/ObjectBase'
import { objectRegistry } from '../core/ObjectRegistry'
import { eventBus, SystemEvents } from '../core/EventBus'

export const useObjectStore = defineStore('objects', () => {
  const objects = ref(new Map<string, SpaceObject>())
  const selectedObjectId = ref<string | null>(null)
  const centralBody = ref<SpaceObject | null>(null)

  const objectList = computed(() => Array.from(objects.value.values()))
  const objectCount = computed(() => objects.value.size)
  
  const selectedObject = computed(() => 
    selectedObjectId.value ? objects.value.get(selectedObjectId.value) || null : null
  )
  
  const objectsByType = computed(() => {
    const grouped: Record<string, SpaceObject[]> = {}
    objectList.value.forEach(obj => {
      if (!grouped[obj.type]) grouped[obj.type] = []
      grouped[obj.type].push(obj)
    })
    return grouped
  })

  // 树形数据，按类型分组
  const treeData = computed(() => {
    const typeGroups: Record<string, any[]> = {}
    
    objectList.value.forEach(obj => {
      const type = obj.type || 'other'
      if (!typeGroups[type]) typeGroups[type] = []
      typeGroups[type].push({
        id: obj.id,
        label: obj.name,
        type: obj.type,
        status: obj.metadata?.status || '正常',
        children: obj.children?.map((childId: string) => {
          const child = objects.value.get(childId)
          return child ? { id: child.id, label: child.name, type: child.type } : null
        }).filter(Boolean) || []
      })
    })

    // 按类型生成树节点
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
      'constellation': '星座',
      'celestial_body': '天体',
      'area_target': '区域目标',
      'coverage': '覆盖定义',
    }

    return Object.entries(typeGroups).map(([type, items]) => ({
      id: `group-${type}`,
      label: `${typeLabels[type] || type} (${items.length})`,
      type: type,
      children: items
    }))
  })

  function createObject(type: string, options?: Partial<SpaceObjectOptions>): SpaceObject {
    const obj = objectRegistry.createObject(type, options)
    objects.value.set(obj.id, obj)
    if (obj.type === 'celestial_body' && !centralBody.value) {
      centralBody.value = obj
    }
    eventBus.emit(SystemEvents.OBJECT_CREATED, obj)
    return obj
  }

  function removeObject(id: string): boolean {
    return deleteObject(id)
  }

  function deleteObject(id: string): boolean {
    const obj = objects.value.get(id)
    if (!obj) return false
    obj.children.forEach(childId => deleteObject(childId))
    if (obj.parentId) {
      const parent = objects.value.get(obj.parentId)
      if (parent) parent.removeChild(id)
    }
    if (centralBody.value && obj.id === centralBody.value.id) {
      centralBody.value = null
    }
    if (selectedObjectId.value === id) {
      selectedObjectId.value = null
    }
    objects.value.delete(id)
    eventBus.emit(SystemEvents.OBJECT_DELETED, id)
    return true
  }

  function updateObject(id: string, updates: Partial<SpaceObjectBase>): boolean {
    const obj = objects.value.get(id)
    if (!obj) return false
    obj.update(updates)
    eventBus.emit(SystemEvents.OBJECT_UPDATED, obj)
    return true
  }

  function selectObject(id: string | null): void {
    selectedObjectId.value = id
    if (id) {
      const obj = objects.value.get(id)
      eventBus.emit(SystemEvents.OBJECT_SELECTED, obj)
      eventBus.emit(SystemEvents.CESIUM_FLYTO, obj)
    } else {
      eventBus.emit(SystemEvents.OBJECT_SELECTED, null)
    }
  }

  function cloneObject(id: string, newName?: string): SpaceObject | null {
    const original = objects.value.get(id)
    if (!original) return null
    const cloned = objectRegistry.cloneObject(original, newName)
    Object.keys(original.metadata).forEach(key => {
      cloned.metadata[key] = original.metadata[key]
    })
    if (original.orbit) cloned.setOrbit({ ...original.orbit })
    objects.value.set(cloned.id, cloned)
    eventBus.emit(SystemEvents.OBJECT_CLONED, cloned, original)
    return cloned
  }

  function getObject(id: string): SpaceObject | undefined {
    return objects.value.get(id)
  }

  function getObjectsByType(type: string): SpaceObject[] {
    return objectList.value.filter(obj => obj.type === type)
  }

  function getRootObjects(): SpaceObject[] {
    return objectList.value.filter(obj => !obj.parentId)
  }

  function addChildToObject(parentId: string, childId: string): boolean {
    const parent = objects.value.get(parentId)
    const child = objects.value.get(childId)
    if (!parent || !child) return false
    child.parentId = parentId
    parent.addChild(childId)
    eventBus.emit(SystemEvents.OBJECT_UPDATED, parent)
    eventBus.emit(SystemEvents.OBJECT_UPDATED, child)
    return true
  }

  function removeChildFromObject(parentId: string, childId: string): boolean {
    const parent = objects.value.get(parentId)
    const child = objects.value.get(childId)
    if (!parent || !child) return false
    child.parentId = undefined
    parent.removeChild(childId)
    eventBus.emit(SystemEvents.OBJECT_UPDATED, parent)
    eventBus.emit(SystemEvents.OBJECT_UPDATED, child)
    return true
  }

  function clearAll(): void {
    objects.value.clear()
    selectedObjectId.value = null
    centralBody.value = null
    eventBus.emit(SystemEvents.SCENE_CLEARED)
  }

  function loadFromJSON(data: SpaceObjectBase[]): void {
    clearAll()
    data.forEach(objData => {
      const obj = SpaceObject.fromJSON(objData)
      objects.value.set(obj.id, obj)
      if (obj.type === 'celestial_body' && !centralBody.value) {
        centralBody.value = obj
      }
    })
    eventBus.emit(SystemEvents.SCENE_LOADED, objectList.value)
  }

  function toJSON(): (SpaceObjectBase & { orbit?: any })[] {
    return objectList.value.map(obj => obj.toJSON())
  }

  function initializeDefaultCentralBody(): void {
    if (!centralBody.value) {
      createObject('celestial_body', {
        name: '地球',
        position: { longitude: 0, latitude: 0, altitude: 0 },
        metadata: { radius: 6371, mass: 5.97e24, mu: 398600.4418 }
      })
    }
  }

  // 初始化模拟数据
  function initMockData(): void {
    if (objects.value.size > 0) return

    // 创建卫星
    createObject('satellite', {
      name: 'FY-4A 气象卫星',
      position: { longitude: 105.0, latitude: 0, altitude: 35786000 },
      metadata: { status: '正常', orbitType: 'GEO', launchDate: '2016-12-11' }
    })

    createObject('satellite', {
      name: 'BeiDou-3 M1',
      position: { longitude: 120.0, latitude: 0, altitude: 21500000 },
      metadata: { status: '正常', orbitType: 'MEO', launchDate: '2018-02-12' }
    })

    createObject('satellite', {
      name: 'Sentinel-1A',
      position: { longitude: 45.0, latitude: 60.0, altitude: 693000 },
      metadata: { status: '正常', orbitType: 'LEO', launchDate: '2014-04-03' }
    })

    // 创建地面站
    createObject('ground_station', {
      name: '北京测控站',
      position: { longitude: 116.4, latitude: 39.9, altitude: 50 },
      metadata: { status: '正常', type: '测控站' }
    })

    createObject('ground_station', {
      name: '西安卫星测控中心',
      position: { longitude: 108.9, latitude: 34.3, altitude: 400 },
      metadata: { status: '正常', type: '测控中心' }
    })

    createObject('ground_station', {
      name: '喀什测控站',
      position: { longitude: 75.9, latitude: 39.5, altitude: 1300 },
      metadata: { status: '正常', type: '测控站' }
    })

    // 创建舰船
    createObject('ship', {
      name: '远望3号测量船',
      position: { longitude: 130.0, latitude: -10.0, altitude: 0 },
      metadata: { status: '正常', type: '测量船' }
    })

    createObject('ship', {
      name: '远望5号测量船',
      position: { longitude: 160.0, latitude: 5.0, altitude: 0 },
      metadata: { status: '正常', type: '测量船' }
    })

    // 创建飞机
    createObject('aircraft', {
      name: '侦察机-01',
      position: { longitude: 120.0, latitude: 25.0, altitude: 10000 },
      metadata: { status: '正常', type: '侦察机' }
    })

    // 创建导弹
    createObject('missile', {
      name: '测试导弹-A',
      position: { longitude: 110.0, latitude: 35.0, altitude: 0 },
      metadata: { status: '未启动', type: '测试' }
    })

    // 创建区域目标
    createObject('area_target', {
      name: '南海观测区',
      position: { longitude: 115.0, latitude: 15.0, altitude: 0 },
      metadata: { status: '正常' }
    })

    // 创建传感器（附加对象）
    createObject('sensor', {
      name: '光学传感器-1',
      position: { longitude: 0, latitude: 0, altitude: 0 },
      metadata: { status: '正常', type: '光学' }
    })

    createObject('sensor', {
      name: 'SAR传感器-1',
      position: { longitude: 0, latitude: 0, altitude: 0 },
      metadata: { status: '正常', type: 'SAR' }
    })

    // 创建天线
    createObject('antenna', {
      name: 'X波段天线-1',
      position: { longitude: 0, latitude: 0, altitude: 0 },
      metadata: { status: '正常', frequency: 'X-band' }
    })

    console.log('模拟数据初始化完成，共', objects.value.size, '个对象')
  }

  return {
    objects, selectedObjectId, centralBody,
    objectList, objectCount, selectedObject, objectsByType, treeData,
    createObject, removeObject, deleteObject, updateObject, selectObject, cloneObject,
    getObject, getObjectsByType, getRootObjects,
    addChildToObject, removeChildFromObject,
    clearAll, loadFromJSON, toJSON, initializeDefaultCentralBody, initMockData,
  }
})
