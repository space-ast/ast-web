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

  function createObject(type: string, options?: Partial<SpaceObjectOptions>): SpaceObject {
    const obj = objectRegistry.createObject(type, options)
    objects.value.set(obj.id, obj)
    if (obj.type === 'celestial_body' && !centralBody.value) {
      centralBody.value = obj
    }
    eventBus.emit(SystemEvents.OBJECT_CREATED, obj)
    return obj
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

  return {
    objects, selectedObjectId, centralBody,
    objectList, objectCount, selectedObject, objectsByType,
    createObject, deleteObject, updateObject, selectObject, cloneObject,
    getObject, getObjectsByType, getRootObjects,
    addChildToObject, removeChildFromObject,
    clearAll, loadFromJSON, toJSON, initializeDefaultCentralBody,
  }
})
