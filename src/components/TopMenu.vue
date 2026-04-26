<template>
  <header class="top-menu">
    <!-- Logo 和品牌 -->
    <div class="brand-section">
      <div class="logo">
        <el-icon :size="20"><Satellite /></el-icon>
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
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  padding: 0 16px;
  position: relative;
  z-index: 1000;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
}

/* 品牌区域 */
.brand-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-right: 20px;
  border-right: 1px solid #e4e7ed;
  margin-right: 12px;
}

.logo {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.brand-info {
  display: flex;
  flex-direction: column;
}

.brand-name {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  letter-spacing: 0.3px;
}

.brand-subtitle {
  font-size: 10px;
  color: #909399;
  margin-top: 1px;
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
  color: #606266;
  border-bottom: 2px solid transparent;
  height: 56px;
  line-height: 56px;
  padding: 0 14px;
  transition: all 0.2s ease;
}

.main-nav :deep(.el-menu-item:hover),
.main-nav :deep(.el-sub-menu__title:hover) {
  color: #409eff;
  background: #f5f7fa;
}

.main-nav :deep(.el-sub-menu.is-active > .el-sub-menu__title) {
  color: #409eff;
  border-bottom-color: #409eff;
}

.main-nav :deep(.el-menu-item.is-active) {
  color: #409eff;
  border-bottom-color: #409eff;
}

.main-nav :deep(.el-sub-menu__title .el-icon) {
  margin-right: 4px;
}

/* 下拉菜单 */
:deep(.el-menu--popup) {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 6px 0;
  min-width: 170px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

:deep(.el-menu--popup .el-menu-item) {
  color: #606266;
  height: 38px;
  line-height: 38px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-menu--popup .el-menu-item:hover) {
  background: #f5f7fa;
  color: #409eff;
}

:deep(.el-menu--popup .el-menu-item .el-icon) {
  font-size: 15px;
  color: #909399;
}

:deep(.el-menu--popup .el-menu-item:hover .el-icon) {
  color: #409eff;
}

:deep(.el-menu--popup .el-divider) {
  margin: 6px 0;
}

/* 快捷操作区 */
.quick-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-left: 12px;
  border-left: 1px solid #e4e7ed;
  margin-left: 12px;
}

.quick-actions .el-button {
  background: transparent;
  border: 1px solid #dcdfe6;
  color: #606266;
  transition: all 0.2s ease;
}

.quick-actions .el-button:hover {
  background: #f5f7fa;
  color: #409eff;
  border-color: #409eff;
}

.quick-actions .el-button .el-icon {
  font-size: 15px;
}

.divider {
  width: 1px;
  height: 20px;
  background: #e4e7ed;
  margin: 0 2px;
}

/* Badge 样式 */
.quick-actions :deep(.el-badge__content) {
  background: #f56c6c;
  border: none;
  font-size: 10px;
  height: 14px;
  line-height: 14px;
  padding: 0 4px;
}

/* Dropdown 样式 */
:deep(.el-dropdown-menu) {
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  padding: 6px 0;
  min-width: 150px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

:deep(.el-dropdown-menu__item) {
  color: #606266;
  padding: 9px 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

:deep(.el-dropdown-menu__item:hover) {
  background: #f5f7fa;
  color: #409eff;
}

:deep(.el-dropdown-menu__item .el-icon) {
  font-size: 15px;
  color: #909399;
}

:deep(.el-dropdown-menu__item:hover .el-icon) {
  color: #409eff;
}
</style>
