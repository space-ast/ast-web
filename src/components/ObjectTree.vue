<template>
  <!-- 折叠状态下显示的展开按钮 -->
  <div 
    v-if="uiStore.leftPanelCollapsed" 
    class="collapsed-trigger"
    @click="uiStore.toggleLeftPanel"
  >
    <el-icon :size="18"><DArrowRight /></el-icon>
    <span class="trigger-text">对象树</span>
  </div>
  
  <!-- 展开状态下的面板内容 -->
  <div 
    v-else 
    class="left-panel" 
    :style="{ width: uiStore.leftPanelWidth + 'px' }"
  >
    <!-- 头部 -->
    <div class="panel-header">
      <h3>场景对象树</h3>
      <div class="header-actions">
        <el-tooltip content="添加对象" placement="bottom">
          <el-button size="small" @click="handleAddObject" :icon="Plus" circle />
        </el-tooltip>
        <el-tooltip content="刷新" placement="bottom">
          <el-button size="small" @click="handleRefresh" :icon="Refresh" circle />
        </el-tooltip>
        <el-tooltip content="折叠面板" placement="bottom">
          <el-button size="small" @click="uiStore.toggleLeftPanel" :icon="Fold" circle />
        </el-tooltip>
      </div>
    </div>
    
    <!-- 搜索框 -->
    <div class="search-box">
      <el-input placeholder="搜索对象..." v-model="searchQuery" :prefix-icon="Search" clearable />
    </div>
    
    <!-- 对象统计 -->
    <div class="object-stats">
      <el-tag size="small">总数: {{ objectStore.objectCount }}</el-tag>
      <el-tag size="small" type="success">选中: {{ selectedCount }}</el-tag>
    </div>
    
    <!-- 对象树 -->
    <div class="object-tree" v-loading="loading">
      <el-tree
        ref="treeRef"
        :data="treeData"
        node-key="id"
        :default-expand-all="true"
        :expand-on-click-node="false"
        :highlight-current="true"
        :current-node-key="objectStore.selectedObjectId || undefined"
        :filter-node-method="filterNode"
        draggable
        :allow-drop="allowDrop"
        :allow-drag="allowDrag"
        @node-click="handleNodeClick"
        @node-contextmenu="handleContextMenu"
        @node-drag-end="handleDragEnd"
      >
        <template #default="{ node, data }">
          <span class="tree-node" @contextmenu.prevent="handleContextMenu($event, data)">
            <span class="node-icon">
              <el-icon :color="getObjectColor(data.type)">
                <component :is="getObjectIcon(data.type)" />
              </el-icon>
            </span>
            <span class="node-label">{{ node.label }}</span>
            <span v-if="data.status" class="status-badge" :class="data.status">
              {{ data.status }}
            </span>
          </span>
        </template>
      </el-tree>
      
      <el-empty v-if="!loading && objectStore.objectCount === 0" description="暂无对象，请点击添加按钮创建">
        <el-button type="primary" @click="handleAddObject">添加对象</el-button>
      </el-empty>
    </div>
    
    <!-- 右侧拖拽调整宽度的把手 -->
    <div 
      class="resize-handle"
      @mousedown="startResize"
    ></div>
  </div>
  
  <!-- 右键菜单 -->
  <div v-show="contextMenuVisible" class="context-menu" :style="{ left: contextMenuPos.x + 'px', top: contextMenuPos.y + 'px' }">
    <div class="menu-item" @click="handleEdit">
      <el-icon><Edit /></el-icon><span>编辑</span>
    </div>
    <div class="menu-item" @click="handleClone">
      <el-icon><CopyDocument /></el-icon><span>复制</span>
    </div>
    <el-divider style="margin: 4px 0" />
    <div class="menu-item danger" @click="handleDelete">
      <el-icon><Delete /></el-icon><span>删除</span>
    </div>
  </div>
  
  <!-- 属性编辑抽屉 -->
  <el-drawer v-model="propertyDrawerVisible" title="对象属性" direction="rtl" size="400px" :before-close="handlePropertyDrawerClose">
    <ObjectPropertyPanel v-if="editingObject" :object="editingObject" @update="handlePropertyUpdate" @close="propertyDrawerVisible = false" />
  </el-drawer>
  
  <!-- 删除确认对话框 -->
  <el-dialog v-model="deleteDialogVisible" title="确认删除" width="400px">
    <p>确定要删除对象「{{ deletingObjectName }}」吗？</p>
    <p v-if="hasChildren" style="color: #e6a23c; font-size: 13px;">
      该对象包含子对象，也将被一并删除。
    </p>
    <template #footer>
      <el-button @click="deleteDialogVisible = false">取消</el-button>
      <el-button type="danger" @click="confirmDelete">删除</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  Search, Fold, Plus, Refresh, Edit, CopyDocument, Delete,
  Link, CircleCheck, Compass, Bell, Folder, Coin, Guide, Histogram,
  Monitor, Location, Opportunity, Timer, Grid, DArrowRight
} from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'
import { eventBus, SystemEvents } from '../core/EventBus'
import ObjectPropertyPanel from './ObjectPropertyPanel.vue'

const objectStore = useObjectStore()
const uiStore = useUIStore()

// 状态
const searchQuery = ref('')
const loading = ref(false)
const treeRef = ref()
const selectedCount = ref(0)
const contextMenuVisible = ref(false)
const contextMenuPos = ref({ x: 0, y: 0 })
const contextMenuObject = ref<any>(null)
const propertyDrawerVisible = ref(false)
const editingObject = ref<any>(null)
const deleteDialogVisible = ref(false)
const deletingObjectName = ref('')
const hasChildren = ref(false)

// 树数据
const treeData = computed(() => objectStore.treeData)

// 过滤节点
const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label?.toLowerCase().includes(value.toLowerCase())
}

// 监听搜索
watch(searchQuery, (val) => {
  treeRef.value?.filter(val)
})

// 获取对象图标
const iconMap: Record<string, any> = {
  'satellite': Opportunity,
  'constellation': Grid,
  'ground_station': Location,
  'sensor': Monitor,
  'antenna': Bell,
  'facility': Folder,
  'region': Guide,
  'orbit': Coin,
  'target': Opportunity,
  'task': Timer,
  'default': Link
}

function getObjectIcon(type: string) {
  return iconMap[type] || iconMap['default']
}

// 获取对象颜色
const colorMap: Record<string, string> = {
  'satellite': '#409eff',
  'constellation': '#67c23a',
  'ground_station': '#e6a23c',
  'sensor': '#f56c6c',
  'antenna': '#909399',
  'facility': '#b37feb',
  'region': '#13c2c2',
  'orbit': '#722ed1',
  'target': '#eb2f96',
  'task': '#faad14',
  'default': '#606266'
}

function getObjectColor(type: string) {
  return colorMap[type] || colorMap['default']
}

// 添加对象
function handleAddObject() {
  uiStore.openInsertDialog()
}

// 刷新
function handleRefresh() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('刷新成功')
  }, 500)
}

// 节点点击
function handleNodeClick(data: any) {
  objectStore.selectObject(data.id)
  selectedCount.value = 1
}

// 右键菜单
function handleContextMenu(event: MouseEvent, data: any) {
  event.preventDefault()
  contextMenuObject.value = data
  contextMenuPos.value = { x: event.clientX, y: event.clientY }
  contextMenuVisible.value = true
}

// 编辑
function handleEdit() {
  contextMenuVisible.value = false
  editingObject.value = contextMenuObject.value
  propertyDrawerVisible.value = true
}

// 复制
function handleClone() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    objectStore.cloneObject(contextMenuObject.value.id)
    ElMessage.success('对象已复制')
  }
}

// 删除
function handleDelete() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    deletingObjectName.value = contextMenuObject.value.label || contextMenuObject.value.name
    hasChildren.value = contextMenuObject.value.children?.length > 0
    deleteDialogVisible.value = true
  }
}

// 确认删除
function confirmDelete() {
  if (contextMenuObject.value) {
    objectStore.removeObject(contextMenuObject.value.id)
    ElMessage.success('对象已删除')
  }
  deleteDialogVisible.value = false
}

// 属性更新
function handlePropertyUpdate(updates: any) {
  if (editingObject.value) {
    objectStore.updateObject(editingObject.value.id, updates)
    ElMessage.success('属性已更新')
  }
}

function handlePropertyDrawerClose() {
  propertyDrawerVisible.value = false
  editingObject.value = null
}

// 拖拽相关
const allowDrop = (draggingNode: any, dropNode: any, type: string) => {
  return type !== 'inner' || dropNode.data.type === 'folder' || dropNode.data.type === 'constellation'
}

const allowDrag = (draggingNode: any) => {
  return true
}

const handleDragEnd = (draggingNode: any, dropNode: any, dropType: string) => {
  ElMessage.success('移动成功: ' + draggingNode.data.label)
}

// 关闭右键菜单
function closeContextMenu() {
  contextMenuVisible.value = false
}

// 拖拽调整宽度
let isResizing = false

function startResize(e: MouseEvent) {
  isResizing = true
  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', stopResize)
}

function handleResize(e: MouseEvent) {
  if (!isResizing) return
  const newWidth = e.clientX
  uiStore.setLeftPanelWidth(newWidth)
}

function stopResize() {
  isResizing = false
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
}

onMounted(() => {
  document.addEventListener('click', closeContextMenu)
})

onUnmounted(() => {
  document.removeEventListener('click', closeContextMenu)
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
})
</script>

<style scoped>
/* 折叠状态下的触发按钮 */
.collapsed-trigger {
  width: 40px;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #fff;
  border-right: 1px solid #e4e7ed;
  cursor: pointer;
  transition: all 0.3s ease;
  writing-mode: vertical-rl;
  text-orientation: mixed;
}

.collapsed-trigger:hover {
  background: #f5f7fa;
  color: #409eff;
}

.trigger-text {
  font-size: 13px;
  font-weight: 500;
}

/* 展开状态的面板 */
.left-panel {
  background-color: #f5f5f5;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  position: relative;
  min-width: 200px;
  max-width: 500px;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.panel-header {
  padding: 10px 12px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
}

.panel-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 4px;
}

.search-box {
  padding: 10px;
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
}

.object-stats {
  padding: 8px 10px;
  display: flex;
  gap: 8px;
  background: #fff;
  border-bottom: 1px solid #e0e0e0;
}

.object-tree {
  flex: 1;
  overflow: auto;
  padding: 10px;
  background: #fff;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.node-icon {
  display: flex;
  align-items: center;
}

.node-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-badge {
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 8px;
  white-space: nowrap;
}

.status-badge.正常 {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.status-badge.异常 {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

.status-badge.未启动 {
  background-color: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
}

/* 右键菜单 */
.context-menu {
  position: fixed;
  background: #fff;
  border: 1px solid #e4e4e7;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  padding: 4px 0;
  z-index: 9999;
  min-width: 120px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.2s;
}

.menu-item:hover {
  background: #f5f7fa;
}

.menu-item.danger {
  color: #f56c6c;
}

.menu-item.danger:hover {
  background: #fef0f0;
}

/* 调整宽度的把手 */
.resize-handle {
  position: absolute;
  right: 0;
  top: 0;
  width: 4px;
  height: 100%;
  cursor: col-resize;
  background: transparent;
  transition: background 0.2s;
}

.resize-handle:hover {
  background: #409eff;
}

:deep(.el-tree-node__content) {
  cursor: pointer;
}

:deep(.el-tree-node.is-dragging .el-tree-node__content) {
  opacity: 0.5;
}

:deep(.el-tree-node.is-drop-inner .el-tree-node__content) {
  background: #ecf5ff;
}
</style>
