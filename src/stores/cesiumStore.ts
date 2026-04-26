import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import { eventBus, SystemEvents } from '../core/EventBus'
import { SpaceObject } from '../core/ObjectBase'

export const useCesiumStore = defineStore('cesium', () => {
  const viewer = shallowRef<any>(null)
  const entityMap = ref(new Map<string, string>())
  const entities = shallowRef<any>(null)
  const isInitialized = ref(false)

  function setViewer(viewerInstance: any): void {
    viewer.value = viewerInstance
    entities.value = viewerInstance.entities
    isInitialized.value = true
    setupEventListeners()
  }

  function setupEventListeners(): void {
    eventBus.on(SystemEvents.OBJECT_CREATED, (obj: SpaceObject) => { addEntity(obj) })
    eventBus.on(SystemEvents.OBJECT_DELETED, (id: string) => { removeEntity(id) })
    eventBus.on(SystemEvents.OBJECT_UPDATED, (obj: SpaceObject) => { updateEntity(obj) })
    eventBus.on(SystemEvents.CESIUM_FLYTO, (obj: SpaceObject) => { flyToObject(obj) })
    eventBus.on(SystemEvents.OBJECT_SELECTED, (obj: SpaceObject | null) => { highlightEntity(obj) })
  }

  function addEntity(obj: SpaceObject): string | null {
    if (!entities.value) return null
    const color = Cesium.Color.fromCssColorString(obj.getDefaultColor())
    const entityOptions: any = {
      id: obj.id, name: obj.name,
      position: Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude),
      point: { pixelSize: getEntitySize(obj), color, outlineColor: Cesium.Color.WHITE, outlineWidth: 1, disableDepthTestDistance: Number.POSITIVE_INFINITY },
      label: { text: obj.name, font: '14px sans-serif', fillColor: Cesium.Color.WHITE, outlineColor: Cesium.Color.BLACK, outlineWidth: 2, style: Cesium.LabelStyle.FILL_AND_OUTLINE, verticalOrigin: Cesium.VerticalOrigin.TOP, pixelOffset: new Cesium.Cartesian2(0, 15), show: true, disableDepthTestDistance: Number.POSITIVE_INFINITY },
    }
    if (obj.type === 'celestial_body') {
      entityOptions.billboard = { image: createCircleImage(obj.metadata?.radius || 6371, obj.getDefaultColor()), scale: 0.5, minimumPixelSize: 64, disableDepthTestDistance: Number.POSITIVE_INFINITY }
      delete entityOptions.label
      delete entityOptions.point
    }
    const entity = entities.value.add(entityOptions)
    entityMap.value.set(obj.id, entity.id)
    return entity.id
  }

  function removeEntity(id: string): boolean {
    if (!entities.value) return false
    const entityId = entityMap.value.get(id)
    if (entityId) { entities.value.removeById(entityId); entityMap.value.delete(id); return true }
    return false
  }

  function updateEntity(obj: SpaceObject): void {
    if (!entities.value) return
    const entityId = entityMap.value.get(obj.id)
    if (!entityId) { addEntity(obj); return }
    const entity = entities.value.getById(entityId)
    if (entity) { entity.position = Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude); entity.name = obj.name; if (entity.label) entity.label.text = obj.name }
  }

  function flyToObject(obj: SpaceObject, duration: number = 1.0): void {
    if (!viewer.value) return
    viewer.value.camera.flyTo({ destination: Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude), duration, offset: new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-45), Math.max(obj.position.altitude * 0.5, 1000)) })
  }

  function highlightEntity(obj: SpaceObject | null): void {
    if (!entities.value) return
    entities.value.values.forEach((entity: any) => { if (entity.point) { entity.point.outlineWidth = 1; entity.point.outlineColor = Cesium.Color.WHITE } })
    if (obj) {
      const entityId = entityMap.value.get(obj.id)
      if (entityId) { const entity = entities.value.getById(entityId); if (entity && entity.point) { entity.point.outlineWidth = 3; entity.point.outlineColor = Cesium.Color.YELLOW } }
    }
  }

  function getEntitySize(obj: SpaceObject): number { const metadata = obj.getTypeMetadata(); let size = metadata?.defaultSize || 8; switch (obj.type) { case 'space_station': size = 20; break; case 'launch_vehicle': size = 15; break; case 'ground_station': size = 12; break } return size }

  function createCircleImage(radius: number, color: string): string {
    const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128
    const ctx = canvas.getContext('2d')
    if (ctx) { const scale = Math.min(64 / radius, 1); const displayRadius = Math.max(radius * scale, 10); ctx.beginPath(); ctx.arc(64, 64, displayRadius, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill(); ctx.beginPath(); ctx.arc(64, 64, displayRadius, 0, 2 * Math.PI); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke() }
    return canvas.toDataURL()
  }

  function zoomToAll(): void { if (!viewer.value || !entities.value || entities.value.values.length === 0) return; viewer.value.zoomTo(entities.value) }
  function clearEntities(): void { if (!entities.value) return; entities.value.removeAll(); entityMap.value.clear() }
  function destroy(): void { if (viewer.value) { viewer.value.destroy(); viewer.value = null; entities.value = null; entityMap.value.clear(); isInitialized.value = false } }

  return { viewer, entities, entityMap, isInitialized, setViewer, addEntity, removeEntity, updateEntity, flyToObject, highlightEntity, zoomToAll, clearEntities, destroy }
})
