<template>
  <header class="top-menu">
    <!-- Logo 和品牌 -->
    <div class="brand-section">
      <div class="logo">
        <el-icon :size="24"><Satellite /></el-icon>
      </div>
      <div class="brand-info">
        <span class="brand-name">AST Space</span>
        <span class="brand-subtitle">航天任务分析平台</span>
      </div>
    </div>

    <!-- 主菜单 -->
    <nav class="main-nav">
      <el-menu
        :default-active="activeIndex"
        mode="horizontal"
        :ellipsis="false"
        @select="handleSelect"
      >
        <el-sub-menu index="insert">
          <template #title>
            <el-icon><Plus /></el-icon>
            <span>插入</span>
          </template>
          <el-menu-item index="insert-ai" @click="handleInsert('ai')">
            <el-icon><MagicStick /></el-icon>
            <span>AI生成对象</span>
          </el-menu-item>
          <el-menu-item index="insert-satellite" @click="handleInsert('satellite')">
            <el-icon><Satellite /></el-icon>
            <span>卫星</span>
          </el-menu-item>
          <el-menu-item index="insert-constellation" @click="handleInsert('constellation')">
            <el-icon><Grid /></el-icon>
            <span>星座</span>
          </el-menu-item>
          <el-menu-item index="insert-ground" @click="handleInsert('ground_station')">
            <el-icon><Location /></el-icon>
            <span>地面站</span>
          </el-menu-item>
          <el-menu-item index="insert-sensor" @click="handleInsert('sensor')">
            <el-icon><Monitor /></el-icon>
            <span>传感器</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="edit">
          <template #title>
            <el-icon><Edit /></el-icon>
            <span>编辑</span>
          </template>
          <el-menu-item index="edit-select">
            <el-icon><Pointer /></el-icon>
            <span>选择对象</span>
          </el-menu-item>
          <el-menu-item index="edit-copy">
            <el-icon><CopyDocument /></el-icon>
            <span>复制</span>
          </el-menu-item>
          <el-menu-item index="edit-paste">
            <el-icon><DocumentCopy /></el-icon>
            <span>粘贴</span>
          </el-menu-item>
          <el-menu-item index="edit-delete">
            <el-icon><Delete /></el-icon>
            <span>删除</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="view">
          <template #title>
            <el-icon><View /></el-icon>
            <span>视图</span>
          </template>
          <el-menu-item index="view-reset" @click="handleViewReset">
            <el-icon><Refresh /></el-icon>
            <span>重置视角</span>
          </el-menu-item>
          <el-menu-item index="view-grid" @click="toggleGrid">
            <el-icon><Grid /></el-icon>
            <span>{{ showGrid ? '隐藏网格' : '显示网格' }}</span>
          </el-menu-item>
          <el-menu-item index="view-orbit" @click="toggleOrbit">
            <el-icon><Orbit /></el-icon>
            <span>{{ showOrbit ? '隐藏轨道' : '显示轨道' }}</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="view-left" @click="toggleLeftPanel">
            <el-icon><DArrowRight /></el-icon>
            <span>{{ uiStore.leftPanelCollapsed ? '显示对象树' : '隐藏对象树' }}</span>
          </el-menu-item>
          <el-menu-item index="view-right" @click="toggleRightPanel">
            <el-icon><DArrowLeft /></el-icon>
            <span>{{ uiStore.rightPanelCollapsed ? '显示AI面板' : '隐藏AI面板' }}</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="analysis">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>分析</span>
          </template>
          <el-menu-item index="analysis-ai">
            <el-icon><Cpu /></el-icon>
            <span>AI任务分析</span>
          </el-menu-item>
          <el-menu-item index="analysis-orbit">
            <el-icon><Orbit /></el-icon>
            <span>轨道计算</span>
          </el-menu-item>
          <el-menu-item index="analysis-coverage">
            <el-icon><MapLocation /></el-icon>
            <span>覆盖分析</span>
          </el-menu-item>
          <el-menu-item index="analysis-link">
            <el-icon><Link /></el-icon>
            <span>链路分析</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="analysis-export">
            <el-icon><Download /></el-icon>
            <span>导出报告</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </nav>

    <!-- 快捷操作区 -->
    <div class="quick-actions">
      <!-- 搜索 -->
      <el-tooltip content="全局搜索" placement="bottom">
        <el-button circle size="small" @click="handleSearch">
          <el-icon><Search /></el-icon>
        </el-button>
      </el-tooltip>

      <!-- 通知 -->
      <el-badge :value="notificationCount" :hidden="notificationCount === 0" :max="99">
        <el-tooltip content="通知" placement="bottom">
          <el-button circle size="small" @click="handleNotification">
            <el-icon><Bell /></el-icon>
          </el-button>
        </el-tooltip>
      </el-badge>

      <!-- 帮助 -->
      <el-tooltip content="帮助文档" placement="bottom">
        <el-button circle size="small" @click="handleHelp">
          <el-icon><QuestionFilled /></el-icon>
        </el-button>
      </el-tooltip>

      <!-- 分隔线 -->
      <div class="divider"></div>

      <!-- 设置 -->
      <el-dropdown trigger="click" @command="handleSettingCommand">
        <el-button circle size="small">
          <el-icon><Setting /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="reset">
              <el-icon><RefreshRight /></el-icon>
              <span>重置布局</span>
            </el-dropdown-item>
            <el-dropdown-item command="cesium">
              <el-icon><Map /></el-icon>
              <span>渲染设置</span>
            </el-dropdown-item>
            <el-dropdown-item command="theme">
              <el-icon><Moon /></el-icon>
              <span>主题设置</span>
            </el-dropdown-item>
            <el-dropdown-item divided command="about">
              <el-icon><InfoFilled /></el-icon>
              <span>关于</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUIStore } from '../stores/uiStore'

const emit = defineEmits(['open-insert-dialog'])
const uiStore = useUIStore()
const activeIndex = ref('')

// 视图状态
const showGrid = ref(false)
const showOrbit = ref(true)
const notificationCount = ref(3)

const handleSelect = (key: string) => {
  activeIndex.value = key
}

const handleInsert = (type: string) => {
  uiStore.openInsertDialog()
  emit('open-insert-dialog')
}

const handleViewReset = () => {
  ElMessage.success('视角已重置')
}

const toggleGrid = () => {
  showGrid.value = !showGrid.value
  ElMessage.success(showGrid.value ? '网格已显示' : '网格已隐藏')
}

const toggleOrbit = () => {
  showOrbit.value = !showOrbit.value
  ElMessage.success(showOrbit.value ? '轨道已显示' : '轨道已隐藏')
}

const toggleLeftPanel = () => {
  uiStore.toggleLeftPanel()
}

const toggleRightPanel = () => {
  uiStore.toggleRightPanel()
}

const handleSearch = () => {
  ElMessage.info('全局搜索功能开发中...')
}

const handleNotification = () => {
  notificationCount.value = 0
  ElMessage.info('通知中心功能开发中...')
}

const handleHelp = () => {
  ElMessage.info('帮助文档功能开发中...')
}

const handleSettingCommand = (command: string) => {
  switch (command) {
    case 'reset':
      uiStore.resetLayout()
      ElMessage.success('布局已重置')
      break
    case 'cesium':
      ElMessage.info('渲染设置功能开发中...')
      break
    case 'theme':
      ElMessage.info('主题设置功能开发中...')
      break
    case 'about':
      ElMessage.info('AST Space v1.0.0 - AI原生航天任务分析平台')
      break
  }
}
</script>

<style scoped>
.top-menu {
  height: 56px;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  align-items: center;
  padding: 0 16px;
  position: relative;
  z-index: 1000;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* 品牌区域 */
.brand-section {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-right: 24px;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  margin-right: 16px;
}

.logo {
  width: 40px;
  height: 40px;
  background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}

.brand-info {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  letter-spacing: 0.5px;
}

.brand-subtitle {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.5);
  margin-top: 2px;
}

/* 主导航 */
.main-nav {
  flex: 1;
  display: flex;
  align-items: center;
}

.main-nav :deep(.el-menu) {
  background: transparent;
  border-bottom: none;
  height: 56px;
}

.main-nav :deep(.el-menu-item),
.main-nav :deep(.el-sub-menu__title) {
  color: rgba(255, 255, 255, 0.8);
  border-bottom: none;
  height: 56px;
  line-height: 56px;
  padding: 0 16px;
  transition: all 0.2s ease;
}

.main-nav :deep(.el-menu-item:hover),
.main-nav :deep(.el-sub-menu__title:hover) {
  color: #fff;
  background: rgba(255, 255, 255, 0.08);
}

.main-nav :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #409eff;
}

.main-nav :deep(.el-menu-item.is-active) {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
}

.main-nav :deep(.el-sub-menu__title .el-sub-menu__icon-arrow) {
  color: rgba(255, 255, 255, 0.6);
}

/* 下拉菜单 */
:deep(.el-menu--popup) {
  background: #1a1a2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px 0;
  min-width: 180px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
}

:deep(.el-menu--popup .el-menu-item) {
  color: rgba(255, 255, 255, 0.8);
  height: 40px;
  line-height: 40px;
  padding: 0 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

:deep(.el-menu--popup .el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

:deep(.el-menu--popup .el-menu-item .el-icon) {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
}

:deep(.el-menu--popup .el-divider) {
  margin: 8px 0;
  border-color: rgba(255, 255, 255, 0.1);
}

/* 快捷操作区 */
.quick-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 16px;
  border-left: 1px solid rgba(255, 255, 255, 0.1);
  margin-left: 16px;
}

.quick-actions .el-button {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.quick-actions .el-button:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.2);
}

.quick-actions .el-button .el-icon {
  font-size: 16px;
}

.divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.1);
  margin: 0 4px;
}

/* Badge 样式 */
.quick-actions :deep(.el-badge__content) {
  background: #f56c6c;
  border: none;
  font-size: 10px;
  height: 16px;
  line-height: 16px;
  padding: 0 5px;
}

/* Dropdown 样式 */
:deep(.el-dropdown-menu) {
  background: #1a1a2e;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 8px 0;
  min-width: 160px;
}

:deep(.el-dropdown-menu__item) {
  color: rgba(255, 255, 255, 0.8);
  padding: 10px 16px;
  display: flex;
  align-items: center;
  gap: 10px;
}

:deep(.el-dropdown-menu__item:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

:deep(.el-dropdown-menu__item .el-icon) {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
}
</style>
