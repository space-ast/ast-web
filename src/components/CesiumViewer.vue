<template>
  <div class="center-panel">
    <div id="cesiumContainer" ref="cesiumContainer"></div>
    <div class="cesium-toolbar">
      <el-button-group>
        <el-button size="small" @click="handleResetView" title="重置视图"><el-icon><HomeFilled /></el-icon></el-button>
        <el-button size="small" @click="handleZoomToAll" title="缩放到全部"><el-icon><FullScreen /></el-icon></el-button>
      </el-button-group>
      <el-divider direction="vertical" />
      <el-button-group>
        <el-button size="small" @click="setImagery('osm')" :type="currentImagery === 'osm' ? 'primary' : ''" title="街道图">街道图</el-button>
        <el-button size="small" @click="setImagery('dark')" :type="currentImagery === 'dark' ? 'primary' : ''" title="深色图">深色图</el-button>
      </el-button-group>
      <el-divider direction="vertical" />
      <el-button size="small" @click="toggleOrbits" :type="showOrbits ? 'primary' : ''" title="显示轨道">轨道</el-button>
    </div>
    <div v-if="loading" class="loading-overlay">
      <el-icon class="is-loading" :size="32"><Loading /></el-icon>
      <span>加载中...</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { HomeFilled, FullScreen, Loading } from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { eventBus, SystemEvents } from '../core/EventBus'
import type { SpaceObject } from '../core/ObjectBase'

const objectStore = useObjectStore()
const cesiumContainer = ref<HTMLElement | null>(null)
const loading = ref(true)
const currentImagery = ref('osm')
const showOrbits = ref(false)
let viewer: any = null

onMounted(() => { initCesium() })
onUnmounted(() => { if (viewer) { viewer.destroy(); viewer = null } })

function initCesium() {
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5N2UyMjcwOS00MDY1LTQxYjEtYjZjMy00YTU0ZTg5MmViYWQiLCJpZCI6MjU5LCJpYXQiOjE3MzA0Mjc4MzB9.zAlnkenaaSuB4LsD3bBt2kLyRiQsQ0XBPX0iBCRZiYo'
  
  viewer = new Cesium.Viewer('cesiumContainer', {
    terrainProvider: new Cesium.EllipsoidTerrainProvider({}),
    baseLayerPicker: false,
    imageryProvider: new Cesium.UrlTemplateImageryProvider({ url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', credit: '© OpenStreetMap contributors', subdomains: ['a', 'b', 'c'] }),
    timeline: false, animation: false, sceneModePicker: false, navigationHelpButton: false, homeButton: false, fullscreenButton: false, infoBox: true, selectionIndicator: true, shadows: false, shouldAnimate: true,
  })
  
  viewer.scene.globe.enableLighting = false
  viewer.scene.fog.enabled = true
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#0a0a0a')
  viewer.scene.screenSpaceCameraController.enablePick = true
  
  viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(116.4, 39.9, 15000000), orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 } })
  
  setupClickHandler()
  setupObjectListeners()
  objectStore.initializeDefaultCentralBody()
  loading.value = false
}

function setupClickHandler() {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  handler.setInputAction((movement: any) => {
    const picked = viewer.scene.pick(movement.position)
    if (Cesium.defined(picked) && picked.id) {
      const entityId = picked.id.id || picked.id
      objectStore.selectObject(entityId)
    } else {
      objectStore.selectObject(null)
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

function setupObjectListeners() {
  eventBus.on(SystemEvents.OBJECT_CREATED, (obj: SpaceObject) => addEntity(obj))
  eventBus.on(SystemEvents.OBJECT_DELETED, (id: string) => { viewer.entities.removeById(id) })
  eventBus.on(SystemEvents.OBJECT_UPDATED, (obj: SpaceObject) => updateEntity(obj))
  eventBus.on(SystemEvents.CESIUM_FLYTO, (obj: SpaceObject) => flyToObject(obj))
  eventBus.on(SystemEvents.OBJECT_SELECTED, (obj: SpaceObject | null) => highlightEntity(obj))
}

function addEntity(obj: SpaceObject) {
  const color = Cesium.Color.fromCssColorString(obj.getDefaultColor())
  const entityOptions: any = {
    id: obj.id, name: obj.name,
    position: Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude),
    point: { pixelSize: getEntitySize(obj), color, outlineColor: Cesium.Color.WHITE, outlineWidth: 1, heightReference: Cesium.HeightReference.NONE, disableDepthTestDistance: Number.POSITIVE_INFINITY },
    label: { text: obj.name, font: '14px sans-serif', fillColor: Cesium.Color.WHITE, outlineColor: Cesium.Color.BLACK, outlineWidth: 2, style: Cesium.LabelStyle.FILL_AND_OUTLINE, verticalOrigin: Cesium.VerticalOrigin.TOP, pixelOffset: new Cesium.Cartesian2(0, 15), show: true, disableDepthTestDistance: Number.POSITIVE_INFINITY },
  }
  if (obj.type === 'celestial_body') {
    entityOptions.billboard = { image: createCircleImage(obj.metadata?.radius || 6371, obj.getDefaultColor()), scale: 0.5, minimumPixelSize: 64, disableDepthTestDistance: Number.POSITIVE_INFINITY }
    entityOptions.label = undefined; entityOptions.point = undefined
  }
  viewer.entities.add(entityOptions)
}

function updateEntity(obj: SpaceObject) {
  const entity = viewer.entities.getById(obj.id)
  if (entity) {
    entity.position = Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude)
    entity.name = obj.name
    if (entity.label) entity.label.text = obj.name
  } else {
    addEntity(obj)
  }
}

function flyToObject(obj: SpaceObject) {
  viewer.camera.flyTo({ destination: Cesium.Cartesian3.fromDegrees(obj.position.longitude, obj.position.latitude, obj.position.altitude), duration: 1.0, offset: new Cesium.HeadingPitchRange(Cesium.Math.toRadians(0), Cesium.Math.toRadians(-45), Math.max(obj.position.altitude * 0.5, 1000)) })
}

function highlightEntity(obj: SpaceObject | null) {
  viewer.entities.values.forEach((entity: any) => { if (entity.point) { entity.point.outlineWidth = 1; entity.point.outlineColor = Cesium.Color.WHITE } })
  if (obj) {
    const entity = viewer.entities.getById(obj.id)
    if (entity && entity.point) { entity.point.outlineWidth = 3; entity.point.outlineColor = Cesium.Color.YELLOW }
  }
}

function getEntitySize(obj: SpaceObject): number {
  const metadata = obj.getTypeMetadata()
  let size = metadata?.defaultSize || 8
  switch (obj.type) { case 'space_station': size = 20; break; case 'launch_vehicle': size = 15; break; case 'ground_station': size = 12; break }
  return size
}

function createCircleImage(radius: number, color: string): string {
  const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const scale = Math.min(64 / radius, 1); const displayRadius = Math.max(radius * scale, 10)
    ctx.beginPath(); ctx.arc(64, 64, displayRadius, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill()
    ctx.beginPath(); ctx.arc(64, 64, displayRadius, 0, 2 * Math.PI); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke()
  }
  return canvas.toDataURL()
}

function handleResetView() { viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(116.4, 39.9, 15000000), orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 } }); ElMessage.success('已重置视图') }
function handleZoomToAll() { if (viewer.entities.values.length > 0) { viewer.zoomTo(viewer.entities); ElMessage.success('已缩放到所有对象') } else { ElMessage.info('暂无对象') } }

function setImagery(type: string) {
  currentImagery.value = type
  if (type === 'osm') {
    viewer.imageryLayers.removeAll()
    viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', credit: '© OpenStreetMap contributors', subdomains: ['a', 'b', 'c'] }))
  } else if (type === 'dark') {
    viewer.imageryLayers.removeAll()
    viewer.imageryLayers.addImageryProvider(new Cesium.UrlTemplateImageryProvider({ url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png', credit: '© CARTO', subdomains: ['a', 'b', 'c', 'd'] }))
  }
}

function toggleOrbits() { showOrbits.value = !showOrbits.value; ElMessage.info(showOrbits.value ? '已显示轨道' : '已隐藏轨道') }
</script>

<style scoped>
.center-panel { flex: 1; position: relative; overflow: hidden; height: 100%; }
#cesiumContainer { width: 100%; height: 100%; }
.cesium-toolbar { position: absolute; top: 10px; left: 10px; display: flex; align-items: center; gap: 8px; padding: 8px; background: rgba(255, 255, 255, 0.9); border-radius: 4px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15); z-index: 1000; }
.loading-overlay { position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.7); color: #fff; gap: 12px; z-index: 2000; }
:deep(.cesium-viewer-bottom) { display: none; }
:deep(.cesium-widget-credits) { display: none !important; }
</style>
