<template>
  <div class="app-container">
    <!-- 顶部菜单栏 -->
    <TopMenu />

    <!-- 主内容区域 -->
    <div class="main-content">
      <!-- 左侧对象树面板 -->
      <ObjectTree 
        :width="leftPanelWidth" 
        @toggle="toggleLeftPanel"
        @node-click="handleNodeClick"
      />

      <!-- 中间Cesium视口 -->
      <CesiumViewer />

      <!-- 右侧AI对话面板 -->
      <AIChat 
        :width="rightPanelWidth" 
        @toggle="toggleRightPanel"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import TopMenu from './components/TopMenu.vue'
import ObjectTree from './components/ObjectTree.vue'
import CesiumViewer from './components/CesiumViewer.vue'
import AIChat from './components/AIChat.vue'

// 响应式数据
const leftPanelWidth = ref(300)
const rightPanelWidth = ref(350)
const leftPanelCollapsed = ref(false)
const rightPanelCollapsed = ref(false)

// 方法
const toggleLeftPanel = () => {
  leftPanelCollapsed.value = !leftPanelCollapsed.value
  leftPanelWidth.value = leftPanelCollapsed.value ? 60 : 300
}

const toggleRightPanel = () => {
  rightPanelCollapsed.value = !rightPanelCollapsed.value
  rightPanelWidth.value = rightPanelCollapsed.value ? 60 : 350
}

const handleNodeClick = (data) => {
  console.log('点击节点:', data)
  // 这里可以添加定位到Cesium中的逻辑
}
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
  height: calc(100vh - 60px);
}
</style>