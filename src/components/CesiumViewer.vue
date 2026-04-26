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
        <el-button size="small" @click="setImagery('osm')" :type="currentImagery === 'osm' ? 'primary' : ''">街道图</el-button>
        <el-button size="small" @click="setImagery('dark')" :type="currentImagery === 'dark' ? 'primary' : ''">深色图</el-button>
      </el-button-group>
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

const emit = defineEmits<{
  (e: 'cesium-ready'): void
}>()

const objectStore = useObjectStore()
const cesiumContainer = ref<HTMLElement | null>(null)
const loading = ref(true)
const currentImagery = ref('osm')

let viewer: any = null

// 对象类型颜色映射
const typeColors: Record<string, string> = {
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
  'planet': '#4fc3f7',
  'star': '#ffd700',
}

// 对象类型大小映射
const typeSizes: Record<string, number> = {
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
  'planet': 15,
  'star': 18,
}

// 地面对象类型
const groundTypes = ['ground_station', 'ship', 'missile', 'rocket', 'area_target', 'vehicle', 'submarine']

onMounted(() => initCesium())
onUnmounted(() => {
  if (viewer) {
    viewer.destroy()
    viewer = null
  }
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
      credit: '© OpenStreetMap',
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
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#1a1a2e')
  
  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(116.4, 30.0, 20000000),
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(-90), roll: 0 }
  })

  // 设置点击处理
  setupClickHandler()
  
  // 设置事件监听 - 同步对象树操作
  setupEventListeners()
  
  loading.value = false
  emit('cesium-ready')
  
  console.log('[CesiumViewer] 初始化完成')
}

// 点击处理
function setupClickHandler() {
  const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas)
  handler.setInputAction((movement: any) => {
    const picked = viewer.scene.pick(movement.position)
    if (Cesium.defined(picked) && picked.id) {
      const entityId = typeof picked.id === 'string' ? picked.id : picked.id.id
      objectStore.selectObject(entityId)
    } else {
      objectStore.selectObject(null)
    }
  }, Cesium.ScreenSpaceEventType.LEFT_CLICK)
}

// 事件监听 - 核心同步逻辑
function setupEventListeners() {
  // 监听：对象创建 -> 在地图上添加实体
  eventBus.on(SystemEvents.OBJECT_CREATED, (data: any) => {
    addEntity(data)
  })

  // 监听：对象删除 -> 从地图上移除实体
  eventBus.on(SystemEvents.OBJECT_DELETED, (id: string) => {
    viewer.entities.removeById(id)
    console.log(`[Cesium] 删除实体: ${id}`)
  })

  // 监听：对象更新 -> 更新地图上的实体
  eventBus.on(SystemEvents.OBJECT_UPDATED, (data: any) => {
    updateEntity(data)
  })

  // 监听：飞行到对象
  eventBus.on(SystemEvents.CESIUM_FLYTO, (data: any) => {
    if (data?.position) {
      flyToPosition(data.position)
    }
  })

  // 监听：高亮对象
  eventBus.on(SystemEvents.OBJECT_SELECTED, (data: any) => {
    highlightEntity(data?.id || null)
  })
}

// 添加实体到地图
function addEntity(data: { id: string; type: string; name: string; position: any }) {
  if (viewer.entities.getById(data.id)) return

  const color = Cesium.Color.fromCssColorString(typeColors[data.type] || '#606266')
  const size = typeSizes[data.type] || 8
  const isGround = groundTypes.includes(data.type)
  const heightRef = isGround ? Cesium.HeightReference.CLAMP_TO_GROUND : Cesium.HeightReference.NONE

  const position = Cesium.Cartesian3.fromDegrees(
    data.position.longitude,
    data.position.latitude,
    data.position.altitude
  )

  viewer.entities.add({
    id: data.id,
    name: data.name,
    position: position,
    point: {
      pixelSize: size,
      color: color,
      outlineColor: Cesium.Color.WHITE,
      outlineWidth: 2,
      heightReference: heightRef,
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    },
    label: {
      text: data.name,
      font: '12px sans-serif',
      fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK,
      outlineWidth: 2,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      verticalOrigin: Cesium.VerticalOrigin.TOP,
      pixelOffset: new Cesium.Cartesian2(0, 14),
      heightReference: heightRef,
      disableDepthTestDistance: Number.POSITIVE_INFINITY,
      scaleByDistance: new Cesium.NearFarScalar(1.5e6, 1.0, 1.5e7, 0.3)
    }
  })

  console.log(`[Cesium] 添加实体: ${data.name}`)
}

// 更新地图上的实体
function updateEntity(data: { id: string; name: string; position: any }) {
  const entity = viewer.entities.getById(data.id)
  if (!entity) {
    addEntity(data as any)
    return
  }

  entity.name = data.name
  entity.position = Cesium.Cartesian3.fromDegrees(
    data.position.longitude,
    data.position.latitude,
    data.position.altitude
  )
  if (entity.label) {
    entity.label.text = data.name
  }
  
  console.log(`[Cesium] 更新实体: ${data.name}`)
}

// 飞行到指定位置
function flyToPosition(position: { longitude: number; latitude: number; altitude: number }) {
  viewer.camera.flyTo({
    destination: Cesium.Cartesian3.fromDegrees(
      position.longitude,
      position.latitude,
      position.altitude
    ),
    duration: 1.0,
    offset: new Cesium.HeadingPitchRange(0, -Math.PI / 4, Math.max(position.altitude * 0.5, 50000))
  })
}

// 高亮实体
function highlightEntity(entityId: string | null) {
  // 重置所有实体
  viewer.entities.values.forEach((entity: any) => {
    if (entity.point) {
      entity.point.outlineWidth = 2
      entity.point.outlineColor = Cesium.Color.WHITE
    }
  })

  // 高亮选中实体
  if (entityId) {
    const entity = viewer.entities.getById(entityId)
    if (entity?.point) {
      entity.point.outlineWidth = 4
      entity.point.outlineColor = Cesium.Color.YELLOW
    }
  }
}

// 工具栏操作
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
  
  const provider = type === 'dark'
    ? new Cesium.UrlTemplateImageryProvider({
        url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}.png',
        credit: '© CARTO',
        subdomains: ['a', 'b', 'c', 'd']
      })
    : new Cesium.UrlTemplateImageryProvider({
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        credit: '© OpenStreetMap',
        subdomains: ['a', 'b', 'c']
      })
  
  viewer.imageryLayers.addImageryProvider(provider)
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
  background: rgba(255, 255, 255, 0.95);
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.loading-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(26, 26, 46, 0.9);
  color: #fff;
  gap: 12px;
  z-index: 2000;
}

:deep(.cesium-viewer-bottom) { display: none; }
:deep(.cesium-widget-credits) { display: none !important; }
</style>
