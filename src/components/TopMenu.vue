<template>
  <header class="top-menu">
    <div class="brand-section">
      <div class="logo">
        <el-icon :size="20"><Star /></el-icon>
      </div>
      <div class="brand-info">
        <span class="brand-name">AST Space</span>
        <span class="brand-subtitle">航天任务分析平台</span>
      </div>
    </div>

    <nav class="main-nav">
      <el-menu :default-active="activeIndex" mode="horizontal" :ellipsis="false" @select="handleSelect">
        <!-- 插入菜单 -->
        <el-sub-menu index="insert">
          <template #title>
            <el-icon><Plus /></el-icon>
            <span>插入</span>
          </template>
          <el-menu-item index="insert-object" @click="handleInsertObject">
            <el-icon><Plus /></el-icon>
            <span>插入对象...</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="insert-ai" @click="handleAIInsert">
            <el-icon><MagicStick /></el-icon>
            <span>AI生成对象</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- 编辑菜单 -->
        <el-sub-menu index="edit">
          <template #title>
            <el-icon><Edit /></el-icon>
            <span>编辑</span>
          </template>
          <el-menu-item index="edit-copy" @click="handleCopy">
            <el-icon><CopyDocument /></el-icon>
            <span>复制选中对象</span>
          </el-menu-item>
          <el-menu-item index="edit-delete" @click="handleDelete">
            <el-icon><Delete /></el-icon>
            <span>删除选中对象</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="edit-clear" @click="handleClearScene">
            <el-icon><DeleteFilled /></el-icon>
            <span>清空场景</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- 视图菜单 -->
        <el-sub-menu index="view">
          <template #title>
            <el-icon><View /></el-icon>
            <span>视图</span>
          </template>
          
          <!-- 面板显示控制 -->
          <el-sub-menu index="view-panels">
            <template #title>
              <el-icon><Menu /></el-icon>
              <span>面板</span>
            </template>
            <el-menu-item index="toggle-left" @click="toggleLeftPanel">
              <el-icon><span :class="leftPanelVisible ? 'check-visible' : 'check-hidden'">✓</span></el-icon>
              <span>左侧面板</span>
            </el-menu-item>
            <el-menu-item index="toggle-right" @click="toggleRightPanel">
              <el-icon><span :class="rightPanelVisible ? 'check-visible' : 'check-hidden'">✓</span></el-icon>
              <span>右侧面板</span>
            </el-menu-item>
          </el-sub-menu>
          
          <!-- 地图底图 -->
          <el-sub-menu index="view-basemap">
            <template #title>
              <el-icon><Picture /></el-icon>
              <span>底图</span>
            </template>
            <el-menu-item index="basemap-osm" @click="setBasemap('osm')">
              <el-icon><span :class="currentBasemap === 'osm' ? 'check-visible' : 'check-hidden'">✓</span></el-icon>
              <span>街道图</span>
            </el-menu-item>
            <el-menu-item index="basemap-dark" @click="setBasemap('dark')">
              <el-icon><span :class="currentBasemap === 'dark' ? 'check-visible' : 'check-hidden'">✓</span></el-icon>
              <span>深色图</span>
            </el-menu-item>
            <el-menu-item index="basemap-satellite" @click="setBasemap('satellite')">
              <el-icon><span :class="currentBasemap === 'satellite' ? 'check-visible' : 'check-hidden'">✓</span></el-icon>
              <span>卫星图</span>
            </el-menu-item>
          </el-sub-menu>
          
          <el-divider />
          
          <el-menu-item index="view-home" @click="handleViewHome">
            <el-icon><HomeFilled /></el-icon>
            <span>初始视角</span>
          </el-menu-item>
          <el-menu-item index="view-all" @click="handleViewAll">
            <el-icon><FullScreen /></el-icon>
            <span>查看全部对象</span>
          </el-menu-item>
          <el-menu-item index="view-fullscreen" @click="toggleFullscreen">
            <el-icon><FullScreen /></el-icon>
            <span>{{ isFullscreen ? '退出全屏' : '全屏显示' }}</span>
          </el-menu-item>
          
          <el-divider />
          
          <el-menu-item index="view-reset-layout" @click="resetLayout">
            <el-icon><RefreshRight /></el-icon>
            <span>重置布局</span>
          </el-menu-item>
        </el-sub-menu>

        <!-- 分析菜单 -->
        <el-sub-menu index="analysis">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>分析</span>
          </template>
          <el-menu-item index="analysis-coverage" @click="handleAnalysis('coverage')">
            <el-icon><Aim /></el-icon>
            <span>覆盖分析</span>
          </el-menu-item>
          <el-menu-item index="analysis-link" @click="handleAnalysis('link')">
            <el-icon><Connection /></el-icon>
            <span>链路分析</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="analysis-export" @click="handleExport">
            <el-icon><Download /></el-icon>
            <span>导出场景</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </nav>

    <div class="quick-actions">
      <el-tooltip content="搜索对象" placement="bottom">
        <el-button circle size="small" @click="handleSearch">
          <el-icon><Search /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="帮助文档" placement="bottom">
        <el-button circle size="small" @click="handleHelp">
          <el-icon><QuestionFilled /></el-icon>
        </el-button>
      </el-tooltip>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUIStore } from '../stores/uiStore'
import { useObjectStore } from '../stores/objectStore'
import { eventBus, SystemEvents } from '../core/EventBus'
import { 
  Star, Plus, MagicStick, Edit, CopyDocument, Delete, DeleteFilled,
  View, RefreshRight, DataAnalysis, Download, Search, QuestionFilled,
  Menu, Picture, HomeFilled, FullScreen, Aim, Connection
} from '@element-plus/icons-vue'

const emit = defineEmits(['open-insert-dialog'])
const uiStore = useUIStore()
const objectStore = useObjectStore()
const activeIndex = ref('')
const currentBasemap = ref('osm')
const isFullscreen = ref(false)

// 计算面板可见性
const leftPanelVisible = computed(() => !uiStore.leftPanelCollapsed)
const rightPanelVisible = computed(() => !uiStore.rightPanelCollapsed)

const handleSelect = (key: string) => { activeIndex.value = key }

// 插入
function handleInsertObject() {
  uiStore.openInsertDialog()
}

function handleAIInsert() {
  uiStore.openInsertDialog()
  ElMessage.info('请在插入对话框中使用AI智能生成功能')
}

// 编辑
function handleCopy() {
  if (!objectStore.selectedObject) {
    ElMessage.warning('请先选中一个对象')
    return
  }
  const cloned = objectStore.cloneObject(objectStore.selectedObjectId!)
  if (cloned) {
    ElMessage.success(`已复制: ${cloned.name}`)
  }
}

function handleDelete() {
  if (!objectStore.selectedObject) {
    ElMessage.warning('请先选中一个对象')
    return
  }
  ElMessageBox.confirm(`确定删除「${objectStore.selectedObject.name}」吗？`, '确认删除', { type: 'warning' })
    .then(() => {
      objectStore.deleteObject(objectStore.selectedObjectId!)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

function handleClearScene() {
  if (objectStore.objectCount === 0) {
    ElMessage.info('场景已是空的')
    return
  }
  ElMessageBox.confirm('确定清空所有对象吗？', '确认', { type: 'warning' })
    .then(() => {
      objectStore.clearAll()
      ElMessage.success('场景已清空')
    })
    .catch(() => {})
}

// 视图 - 面板控制
function toggleLeftPanel() {
  uiStore.leftPanelCollapsed = !uiStore.leftPanelCollapsed
}

function toggleRightPanel() {
  uiStore.rightPanelCollapsed = !uiStore.rightPanelCollapsed
}

// 视图 - 底图切换
function setBasemap(type: string) {
  currentBasemap.value = type
  eventBus.emit('cesium:setBasemap', type)
  ElMessage.success(`已切换到${type === 'osm' ? '街道图' : type === 'dark' ? '深色图' : '卫星图'}`)
}

// 视图 - 视角控制
function handleViewHome() {
  eventBus.emit('cesium:flyHome')
  ElMessage.success('已重置到初始视角')
}

function handleViewAll() {
  if (objectStore.objectCount === 0) {
    ElMessage.info('暂无对象')
    return
  }
  eventBus.emit('cesium:zoomToAll')
  ElMessage.success('已缩放到所有对象')
}

// 全屏
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
    ElMessage.success('已进入全屏模式')
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
    ElMessage.info('已退出全屏模式')
  }
}

// 重置布局
function resetLayout() {
  // 重置面板位置和宽度
  uiStore.leftPanelCollapsed = false
  uiStore.rightPanelCollapsed = false
  uiStore.leftPanelWidth = 300
  uiStore.rightPanelWidth = 300
  uiStore.leftActivePanel = 'objects'
  uiStore.rightActivePanel = 'ai'
  
  ElMessage.success('布局已重置')
}

// 快捷操作
function handleSearch() {
  uiStore.leftActivePanel = 'search'
  uiStore.leftPanelCollapsed = false
}

function handleHelp() {
  uiStore.rightActivePanel = 'help'
  uiStore.rightPanelCollapsed = false
}

// 分析
function handleAnalysis(type: string) {
  ElMessage.info(`${type === 'coverage' ? '覆盖分析' : '链路分析'}功能开发中...`)
}

// 导出
function handleExport() {
  const data = objectStore.toJSON()
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ast-scene-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success('场景已导出')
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
}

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

.brand-info { display: flex; flex-direction: column; }
.brand-name { font-size: 15px; font-weight: 600; color: #303133; }
.brand-subtitle { font-size: 10px; color: #909399; }

.main-nav { flex: 1; display: flex; align-items: center; }
.main-nav :deep(.el-menu) { background: transparent; border-bottom: none; height: 56px; }
.main-nav :deep(.el-menu-item), .main-nav :deep(.el-sub-menu__title) { 
  color: #606266; border-bottom: none; height: 56px; line-height: 56px; padding: 0 14px; 
}
.main-nav :deep(.el-menu-item:hover), .main-nav :deep(.el-sub-menu__title:hover) { 
  color: #409eff; background: #f5f7fa; 
}
.main-nav :deep(.el-sub-menu.is-active > .el-sub-menu__title) { color: #409eff; }
.main-nav :deep(.el-sub-menu__icon-arrow) { display: none !important; }

.quick-actions { 
  display: flex; align-items: center; gap: 6px; 
  padding-left: 12px; border-left: 1px solid #e4e7ed; margin-left: 12px; 
}
.quick-actions .el-button { background: transparent; border: 1px solid #dcdfe6; color: #606266; }
.quick-actions .el-button:hover { background: #f5f7fa; color: #409eff; border-color: #409eff; }
.quick-actions .el-button .el-icon { font-size: 14px; }

/* 勾选标记样式 */
.check-visible { color: #409eff; font-weight: bold; }
.check-hidden { color: transparent; }
</style>

<style>
.el-menu--popup { 
  background: #fff !important; 
  border: 1px solid #e4e7ed !important; 
  border-radius: 6px !important; 
  padding: 6px 0 !important; 
  min-width: 160px !important; 
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important; 
}
.el-menu--popup .el-menu-item { 
  color: #606266 !important; 
  height: 36px !important; 
  line-height: 36px !important; 
  padding: 0 14px !important; 
  display: flex !important; 
  align-items: center !important; 
  gap: 8px !important; 
}
.el-menu--popup .el-menu-item:hover { background: #f5f7fa !important; color: #409eff !important; }
.el-menu--popup .el-menu-item .el-icon { font-size: 14px !important; color: #909399 !important; }
.el-menu--popup .el-menu-item:hover .el-icon { color: #409eff !important; }
.el-menu--popup .el-divider { margin: 6px 0 !important; }
</style>
