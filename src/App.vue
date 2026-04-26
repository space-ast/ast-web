<template>
  <div class="app-container">
    <TopMenu @open-insert-dialog="handleOpenInsertDialog" />
    
    <div class="main-content">
      <!-- 左侧：图标导航栏 + 面板 -->
      <div class="left-section" :style="{ width: leftSectionWidth + 'px' }">
        <LeftSideNav />
        <div v-if="!uiStore.leftPanelCollapsed" class="left-panel-wrapper">
          <ObjectTree v-if="uiStore.leftActivePanel === 'objects'" />
          <LayersPanel v-else-if="uiStore.leftActivePanel === 'layers'" />
          <SearchPanel v-else-if="uiStore.leftActivePanel === 'search'" />
          <ResourcesPanel v-else-if="uiStore.leftActivePanel === 'resources'" />
        </div>
      </div>
      
      <!-- 左侧拖动条 -->
      <div 
        v-if="!uiStore.leftPanelCollapsed"
        class="resize-bar resize-bar-left"
        @mousedown="startResize($event, 'left')"
      >
        <div class="resize-handle"></div>
      </div>
      
      <!-- 中间 Cesium 3D 视图 -->
      <CesiumViewer @cesium-ready="onCesiumReady" />
      
      <!-- 右侧拖动条 -->
      <div 
        v-if="!uiStore.rightPanelCollapsed"
        class="resize-bar resize-bar-right"
        @mousedown="startResize($event, 'right')"
      >
        <div class="resize-handle"></div>
      </div>
      
      <!-- 右侧：面板 + 图标导航栏 -->
      <div class="right-section" :style="{ width: rightSectionWidth + 'px' }">
        <div v-if="!uiStore.rightPanelCollapsed" class="right-panel-wrapper">
          <AIChat v-if="uiStore.rightActivePanel === 'ai'" />
          <PropertiesPanel v-else-if="uiStore.rightActivePanel === 'properties'" />
          <HelpPanel v-else-if="uiStore.rightActivePanel === 'help'" />
          <ObjectTree v-else-if="uiStore.rightActivePanel === 'objects'" />
          <LayersPanel v-else-if="uiStore.rightActivePanel === 'layers'" />
          <SearchPanel v-else-if="uiStore.rightActivePanel === 'search'" />
          <ResourcesPanel v-else-if="uiStore.rightActivePanel === 'resources'" />
        </div>
        <RightSideNav />
      </div>
    </div>
    
    <InsertObjectDialog />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useUIStore, PANEL_CONFIG } from './stores/uiStore'
import { useObjectStore } from './stores/objectStore'
import { eventBus, SystemEvents } from './core/EventBus'
import TopMenu from './components/TopMenu.vue'
import LeftSideNav from './components/LeftSideNav.vue'
import RightSideNav from './components/RightSideNav.vue'
import ObjectTree from './components/ObjectTree.vue'
import AIChat from './components/AIChat.vue'
import CesiumViewer from './components/CesiumViewer.vue'
import InsertObjectDialog from './components/InsertObjectDialog.vue'
import LayersPanel from './components/LayersPanel.vue'
import SearchPanel from './components/SearchPanel.vue'
import ResourcesPanel from './components/ResourcesPanel.vue'
import PropertiesPanel from './components/PropertiesPanel.vue'
import HelpPanel from './components/HelpPanel.vue'

const uiStore = useUIStore()
const objectStore = useObjectStore()

function handleOpenInsertDialog() {
  uiStore.openInsertDialog()
}

function onCesiumReady() {
  objectStore.initMockData()
}

const leftSectionWidth = computed(() => {
  if (uiStore.leftPanelCollapsed) {
    return PANEL_CONFIG.ICON_BAR_WIDTH
  }
  return PANEL_CONFIG.ICON_BAR_WIDTH + uiStore.leftPanelWidth
})

const rightSectionWidth = computed(() => {
  if (uiStore.rightPanelCollapsed) {
    return PANEL_CONFIG.ICON_BAR_WIDTH
  }
  return PANEL_CONFIG.ICON_BAR_WIDTH + uiStore.rightPanelWidth
})

// 拖动调整宽度
let resizing: 'left' | 'right' | null = null
let startX = 0
let startWidth = 0

function startResize(event: MouseEvent, position: 'left' | 'right') {
  resizing = position
  startX = event.clientX
  startWidth = position === 'left' ? uiStore.leftPanelWidth : uiStore.rightPanelWidth
  
  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', stopResize)
  document.body.style.cursor = 'col-resize'
  document.body.style.userSelect = 'none'
}

function handleResize(event: MouseEvent) {
  if (!resizing) return
  
  const deltaX = event.clientX - startX
  let newWidth: number
  
  if (resizing === 'left') {
    newWidth = startWidth + deltaX
  } else {
    newWidth = startWidth - deltaX
  }
  
  uiStore.setPanelWidth(resizing, newWidth)
}

function stopResize() {
  resizing = null
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
  document.body.style.cursor = ''
  document.body.style.userSelect = ''
}

onMounted(() => {
  eventBus.on(SystemEvents.AI_INSERT, ({ prompt }: { prompt: string }) => {
    console.log('AI插入请求:', prompt)
  })
})

onUnmounted(() => {
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
})
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  height: calc(100vh - 56px);
}

.left-section {
  display: flex;
  flex-shrink: 0;
}

.left-panel-wrapper {
  flex: 1;
  overflow: hidden;
}

.right-section {
  display: flex;
  flex-shrink: 0;
}

.right-panel-wrapper {
  flex: 1;
  overflow: hidden;
}

/* 拖动条样式 */
.resize-bar {
  width: 6px;
  background: transparent;
  cursor: col-resize;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;
  z-index: 100;
}

.resize-bar:hover {
  background: rgba(64, 158, 255, 0.1);
}

.resize-bar:active {
  background: rgba(64, 158, 255, 0.2);
}

.resize-handle {
  width: 2px;
  height: 40px;
  background: #dcdfe6;
  border-radius: 1px;
  transition: all 0.2s;
}

.resize-bar:hover .resize-handle {
  background: #409eff;
  height: 60px;
}
</style>
