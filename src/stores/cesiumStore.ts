import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SpaceObject } from '../core/ObjectBase'
import * as Cesium from 'cesium'

export const useCesiumStore = defineStore('cesium', () => {
  const viewer = ref<Cesium.Viewer | null>(null)
  const entities = ref(new Map<string, Cesium.Entity>())
  const selectedEntityId = ref<string | null>(null)

  function initViewer(v: Cesium.Viewer): void {
    viewer.value = v
  }

  function addEntity(obj: SpaceObject): Cesium.Entity | undefined {
    if (!viewer.value) return undefined
    const entity = viewer.value.entities.add({
      id: obj.id,
      name: obj.name,
      position: Cesium.Cartesian3.fromDegrees(
        obj.position.longitude,
        obj.position.latitude,
        obj.position.altitude
      ),
      point: {
        pixelSize: 10,
        color: Cesium.Color.fromCssColorString(obj.getDefaultColor()),
        outlineColor: Cesium.Color.WHITE,
        outlineWidth: 2,
      },
      label: {
        text: obj.name,
        font: '14px sans-serif',
        fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 2,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -15),
      },
    })
    entities.value.set(obj.id, entity)
    return entity
  }

  function removeEntity(id: string): boolean {
    if (!viewer.value) return false
    const entity = entities.value.get(id)
    if (entity) {
      viewer.value.entities.remove(entity)
      entities.value.delete(id)
      return true
    }
    return false
  }

  function updateEntity(obj: SpaceObject): boolean {
    if (!viewer.value) return false
    const entity = entities.value.get(obj.id)
    if (entity) {
      entity.position = new Cesium.ConstantPositionProperty(
        Cesium.Cartesian3.fromDegrees(
          obj.position.longitude,
          obj.position.latitude,
          obj.position.altitude
        )
      )
      entity.name = obj.name
      return true
    }
    return false
  }

  function flyTo(obj: SpaceObject): void {
    if (!viewer.value) return
    viewer.value.camera.flyTo({
      destination: Cesium.Cartesian3.fromDegrees(
        obj.position.longitude,
        obj.position.latitude,
        obj.position.altitude + 1000000
      ),
      duration: 1.5,
    })
  }

  function zoomTo(id: string): void {
    if (!viewer.value) return
    const entity = entities.value.get(id)
    if (entity) {
      viewer.value.zoomTo(entity)
    }
  }

  function clearAll(): void {
    if (!viewer.value) return
    viewer.value.entities.removeAll()
    entities.value.clear()
    selectedEntityId.value = null
  }

  return {
    viewer, entities, selectedEntityId,
    initViewer, addEntity, removeEntity, updateEntity,
    flyTo, zoomTo, clearAll,
  }
})
