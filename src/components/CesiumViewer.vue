<template>
  <div class="center-panel">
    <div id="cesiumContainer" ref="cesiumContainer"></div>
    
    <div class="cesium-toolbar">
      <el-button-group>
        <el-button size="small" @click="handleResetView" title="重置视图">
          <el-icon><HomeFilled /></el-icon>
        </el-button>
        <el-button size="small" @click="handleZoomToAll" title="缩放到全部">
          <el-icon><FullScreen /></el-icon>
        </el-button>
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

const emit = defineEmits<{
  (e: 'cesium-ready'): void
}>()

const objectStore = useObjectStore()
const cesiumContainer = ref<HTMLElement | null>(null)
const loading = ref(true)
const currentImagery = ref('osm')
const showOrbits = ref(false)
let viewer: any = null

onMounted(() => { initCesium() })
onUnmounted(() => { 
  if (viewer) { viewer.destroy(); viewer = null }
  eventBus.off(SystemEvents.OBJECT_CREATED)
  eventBus.off(SystemEvents.OBJECT_DELETED)
  eventBus.off(SystemEvents.OBJECT_UPDATED)
  eventBus.off(SystemEvents.CESIUM_FLYTO)
  eventBus.off(SystemEvents.OBJECT_SELECTED)
})

function initCesium() {
  Cesium.Ion.defaultAccessToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5N2UyMjcwOS00MDY1LTQxYjEtYjZjMy00YTU0ZTg5MmViYWQiLCJpZCI6MjU5LCJpYXQiOjE3MzA0Mjc4MzB9.zAlnkenaaSuB4LsD3bBt2kLyRiQsQ0XBPX0iBCRZiYo'
  
  viewer = new Cesium.Viewer('cesiumContainer', {
    terrainProvider: new Cesium.EllipsoidTerrainProvider({}),
    baseLayerPicker: false,
    imageryProvider: new Cesium.UrlTemplateImageryProvider({ 
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', 
      credit: '© OpenStreetMap contributors', 
      subdomains: ['a', 'b', 'c'] 
    }),
    timeline: false, 
    animation: false, 
    sceneModePicker: false, 
    navigationHelpButton: false, 
    homeButton: false, 
    fullscreenButton: false, 
    infoBox: true, 
    selectionIndicator: true, 
    shadows: false, 
    shouldAnimate: true,
  })
  
  viewer.scene.globe.enableLighting = false
  viewer.scene.fog.enabled = true
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#0a0a0a')
  viewer.scene.screenSpaceCameraController.enablePick = true
  
  viewer.camera.setView({ 
    destination: Cesium.Cartesian3.fromDegrees(116.4, 30.0, 20000000), 
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 } 
  })
  
  setupClickHandler()
  setupObjectListeners()
  
  loading.value = false
  
  // 通知父组件 Cesium 已就绪
  emit('cesium-ready')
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
  eventBus.on(SystemEvents.OBJECT_DELETED, (id: string) => { 
    viewer.entities.removeById(id) 
  })
  eventBus.on(SystemEvents.OBJECT_UPDATED, (obj: SpaceObject) => updateEntity(obj))
  eventBus.on(SystemEvents.CESIUM_FLYTO, (obj: SpaceObject) => flyToObject(obj))
  eventBus.on(SystemEvents.OBJECT_SELECTED, (obj: SpaceObject | null) => highlightEntity(obj))
}

function getObjectColor(type: string): string {
  const colorMap: Record<string, string> = {
    'satellite': '#409eff',
    'ground_station': '#e6a23c',
    'ship': '#67c23a',
    'aircraft': '#f56c6c',
    'missile': '#909399',
    'rocket': '#b37feb',
    'sensor': '#13c2c2',
    'antenna': '#faad14',
    'area_target': '#eb2f96',
    'receiver': '#722ed1',
    'transmitter': '#52c41a',
    'celestial_body': '#1890ff',
  }
  return colorMap[type] || '#606266'
}

function getObjectSize(type: string): number {
  const sizeMap: Record<string, number> = {
    'satellite': 10,
    'ground_station': 12,
    'ship': 8,
    'aircraft': 8,
    'missile': 6,
    'rocket': 10,
    'sensor': 6,
    'antenna': 6,
    'area_target': 14,
    'receiver': 5,
    'transmitter': 5,
    'celestial_body': 20,
  }
  return sizeMap[type] || 8
}

function addEntity(obj: SpaceObject) {
  if (viewer.entities.getById(obj.id)) return
  
  const colorStr = getObjectColor(obj.type)
  const color = Cesium.Color.fromCssColorString(colorStr)
  const size = getObjectSize(obj.type)
  
  const position = Cesium.Cartesian3.fromDegrees(
    obj.position.longitude, 
    obj.position.latitude, 
    obj.position.altitude
  )
  
  const entityOptions: any = {
    id: obj.id,
    name: obj.name,
    position: position,
    description: `<div style="font-family: sans-serif;">
      <h4 style="margin: 0 0 8px 0;">${obj.name}</h4>
      <p style="margin: 4px 0; color: #666;">类型: ${obj.type}</p>
      <p style="margin: 4px 0; color: #666;">经度: ${obj.position.longitude.toFixed(2)}°</p>
      <p style="margin: 4px 0; color: #666;">纬度: ${obj.position.latitude.toFixed(2)}°</p>
      <p style="margin: 4px 0; color: #666;">高度: ${(obj.position.altitude / 1000).toFixed(1)} km</p>
    </div>`
  }
  
  // 地面对象使用 CLAMP_TO_GROUND
  const isGroundObject = ['ground_station', 'ship', 'missile', 'rocket', 'area_target'].includes(obj.type)
  const heightReference = isGroundObject ? Cesium.HeightReference.CLAMP_TO_GROUND : Cesium.HeightReference.NONE
  
  entityOptions.point = {
    pixelSize: size,
    color: color,
    outlineColor: Cesium.Color.WHITE,
    outlineWidth: 2,
    heightReference: heightReference,
    disableDepthTestDistance: Number.POSITIVE_INFINITY
  }
  
  entityOptions.label = {
    text: obj.name,
    font: '12px sans-serif',
    fillColor: Cesium.Color.WHITE,
    outlineColor: Cesium.Color.BLACK,
    outlineWidth: 2,
    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
    verticalOrigin: Cesium.VerticalOrigin.TOP,
    pixelOffset: new Cesium.Cartesian2(0, 12),
    show: true,
    heightReference: heightReference,
    disableDepthTestDistance: Number.POSITIVE_INFINITY,
    scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.3)
  }
  
  viewer.entities.add(entityOptions)
}

function updateEntity(obj: SpaceObject) {
  const entity = viewer.entities.getById(obj.id)
  if (entity) {
    entity.position = Cesium.Cartesian3.fromDegrees(
      obj.position.longitude, 
      obj.position.latitude, 
      obj.position.altitude
    )
    entity.name = obj.name
    if (entity.label) entity.label.text = obj.name
  } else {
    addEntity(obj)
  }
}

function flyToObject(obj: SpaceObject) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(
      obj.position.longitude, 
      obj.position.latitude, 
      obj.position.altitude
    ),
    duration: 1.0,
    offset: new Cesium.HeadingPitchRange(
      Cesium.Math.toRadians(0), 
      Cesium.Math.toRadians(-45), 
      Math.max(obj.position.altitude * 0.5, 10000)
    )
  })
}

function highlightEntity(obj: SpaceObject | null) {
  viewer.entities.values.forEach((entity: any) => {
    if (entity.point) {
      entity.point.outlineWidth = 2
      entity.point.outlineColor = Cesium.Color.WHITE
    }
  })
  
  if (obj) {
    const entity = viewer.entities.getById(obj.id)
    if (entity && entity.point) {
      entity.point.outlineWidth = 4
      entity.point.outlineColor = Cesium.Color.YELLOW
    }
  }
}

function handleResetView() {
  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(116.4, 30.0, 20000000),
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 }
  })
  ElMessage.success('已重置视图')
}

function handleZoomToAll() {
  if (viewer.entities.values.length > 0) {
    viewer.zoomTo(viewer.entities, new Cesium.HeadingPitchRange(0, -Math.PI / 4, 0))
    ElMessage.success('已缩放到所有对象')
  } else {
    ElMessage.info('暂无对象')
  }
}

function setImagery(type: string) {
  currentImagery.value = type
  viewer.imageryLayers.removeAll()
  
  if (type === 'osm') {
    viewer.imageryLayers.addImageryProvider(
      new Cesium.UrlTemplateImageryProvider({
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        credit: '© OpenStreetMap contributors',
        subdomains: ['a', 'b', 'c']
      })
    )
  } else if (type === 'dark') {
    viewer.imageryLayers.addImageryProvider(
      new Cesium.UrlTemplateImageryProvider({
        url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        credit: '© CARTO',
        subdomains: ['a', 'b', 'c', 'd']
      })
    )
  }
}

function toggleOrbits() {
  showOrbits.value = !showOrbits.value
  ElMessage.info(showOrbits.value ? '已显示轨道' : '已隐藏轨道')
}
</script>

<style scoped>
.center-panel {
  flex: 1;
  position: relative;
  overflow: hidden;
  height: 100%;
}

#cesiumContainer {
  width: 100%;
  height: 100%;
}

.cesium-toolbar {
  position: absolute;
  top: 10px;
  left: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  gap: 12px;
  z-index: 2000;
}

:deep(.cesium-viewer-bottom) { display: none; }
:deep(.cesium-widget-credits) { display: none !important; }
</style>
