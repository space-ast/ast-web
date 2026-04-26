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
      
      <!-- 中间 Cesium 3D 视图 -->
      <CesiumViewer @cesium-ready="onCesiumReady" />
      
      <!-- 右侧：面板 + 图标导航栏 -->
      <div class="right-section" :style="{ width: rightSectionWidth + 'px' }">
        <div v-if="!uiStore.rightPanelCollapsed" class="right-panel-wrapper">
          <AIChat v-if="uiStore.rightActivePanel === 'ai'" />
          <PropertiesPanel v-else-if="uiStore.rightActivePanel === 'properties'" />
          <HelpPanel v-else-if="uiStore.rightActivePanel === 'help'" />
          <!-- 动态加载从左侧拖过来的面板 -->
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
import { computed, onMounted } from 'vue'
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

onMounted(() => {
  eventBus.on(SystemEvents.AI_INSERT, ({ prompt }: { prompt: string }) => {
    console.log('AI插入请求:', prompt)
  })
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
  transition: width 0.3s ease;
}

.left-panel-wrapper {
  flex: 1;
  overflow: hidden;
}

.right-section {
  display: flex;
  flex-shrink: 0;
  transition: width 0.3s ease;
}

.right-panel-wrapper {
  flex: 1;
  overflow: hidden;
}
</style>
