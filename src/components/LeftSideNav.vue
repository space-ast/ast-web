<template>
  <div class="side-nav left-nav">
    <div class="nav-icons">
      <div
        v-for="panel in uiStore.leftPanels"
        :key="panel.id"
        class="nav-item"
        :class="{ active: uiStore.leftActivePanel === panel.id && !uiStore.leftPanelCollapsed }"
        :draggable="true"
        @click="handleClick(panel.id)"
        @dragstart="handleDragStart($event, panel)"
        @dragover.prevent
        @drop="handleDrop($event, 'left')"
        :title="panel.name"
      >
        <el-icon><component :is="getIconComponent(panel.icon)" /></el-icon>
        <span class="nav-label">{{ panel.name }}</span>
      </div>
    </div>
    
    <!-- 拖放区域 -->
    <div 
      class="drop-zone"
      @dragover.prevent
      @drop="handleDrop($event, 'left')"
      @dragenter="dropZoneActive = true"
      @dragleave="dropZoneActive = false"
      :class="{ active: dropZoneActive }"
    >
      <el-icon><Plus /></el-icon>
      <span>拖到此处</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { 
  FolderOpened, Files, Search, Box, ChatDotRound, Setting, QuestionFilled, Plus,
  Sunny, Location, Ship, Promotion, Aim
} from '@element-plus/icons-vue'
import { useUIStore } from '../stores/uiStore'

const uiStore = useUIStore()
const dropZoneActive = ref(false)

// 图标组件映射
const iconComponents: Record<string, any> = {
  FolderOpened, Files, Search, Box, ChatDotRound, Setting, QuestionFilled,
  Sunny, Location, Ship, Promotion, Aim
}

function getIconComponent(icon: string) {
  return iconComponents[icon] || FolderOpened
}

function handleClick(panelId: string) {
  uiStore.togglePanel(panelId)
}

// 拖拽开始
function handleDragStart(event: DragEvent, panel: any) {
  event.dataTransfer?.setData('panelId', panel.id)
  event.dataTransfer!.effectAllowed = 'move'
}

// 拖放处理
function handleDrop(event: DragEvent, position: 'left' | 'right') {
  dropZoneActive.value = false
  const panelId = event.dataTransfer?.getData('panelId')
  if (panelId) {
    uiStore.movePanel(panelId, position)
  }
}
</script>

<style scoped>
.side-nav {
  width: 48px;
  background: #2c3e50;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px 0;
  flex-shrink: 0;
}

.nav-icons {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 0 4px;
}

.nav-item {
  width: 40px;
  height: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.6);
  transition: all 0.2s;
  position: relative;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.nav-item.active {
  background: rgba(64, 158, 255, 0.2);
  color: #409eff;
}

.nav-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 20px;
  background: #409eff;
  border-radius: 0 3px 3px 0;
}

.nav-item .el-icon {
  font-size: 18px;
}

.nav-label {
  font-size: 10px;
  margin-top: 2px;
  display: none;
}

.drop-zone {
  width: 40px;
  height: 60px;
  border: 2px dashed rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.3);
  font-size: 10px;
  margin-top: 8px;
  transition: all 0.2s;
}

.drop-zone.active {
  border-color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  color: #409eff;
}

.drop-zone span {
  display: none;
}

.drop-zone .el-icon {
  font-size: 14px;
}
</style>
