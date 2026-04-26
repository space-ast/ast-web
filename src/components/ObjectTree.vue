<template>
  <div class="object-tree-panel">
    <!-- 头部 -->
    <div class="panel-header">
      <div class="header-title">
        <el-icon class="title-icon"><FolderOpened /></el-icon>
        <span>场景对象树</span>
      </div>
      <div class="header-actions">
        <el-tooltip content="添加对象" placement="bottom">
          <el-button size="small" @click="handleAddObject" :icon="Plus" circle />
        </el-tooltip>
        <el-tooltip content="清空场景" placement="bottom">
          <el-button size="small" @click="handleClearAll" :icon="Delete" circle />
        </el-tooltip>
      </div>
    </div>
    
    <!-- 搜索框 -->
    <div class="search-box">
      <el-input 
        v-model="searchQuery" 
        placeholder="搜索对象..." 
        :prefix-icon="Search" 
        clearable 
        size="small" 
      />
    </div>
    
    <!-- 对象统计 -->
    <div class="object-stats">
      <el-tag size="small" type="info">总数: {{ objectStore.objectCount }}</el-tag>
      <el-tag v-if="objectStore.selectedObject" size="small" type="success">
        选中: {{ objectStore.selectedObject.name }}
      </el-tag>
    </div>
    
    <!-- 对象树 -->
    <div class="object-tree">
      <el-tree
        ref="treeRef"
        :data="objectStore.treeData"
        node-key="id"
        :default-expand-all="true"
        :expand-on-click-node="false"
        :highlight-current="true"
        :current-node-key="objectStore.selectedObjectId || undefined"
        :filter-node-method="filterNode"
        @node-click="handleNodeClick"
        @node-contextmenu="handleContextMenu"
      >
        <template #default="{ node, data }">
          <div class="tree-node" :class="{ 'is-group': data.id?.startsWith('group-') }">
            <el-icon class="node-icon" :style="{ color: getNodeColor(data.type) }">
              <component :is="getNodeIcon(data.type)" />
            </el-icon>
            <span class="node-label">{{ node.label }}</span>
            <span v-if="data.status && !data.id?.startsWith('group-')" 
                  class="status-badge" 
                  :class="statusClass(data.status)">
              {{ data.status }}
            </span>
            <!-- 删除按钮 - 仅对象节点显示 -->
            <el-button
              v-if="!data.id?.startsWith('group-')"
              class="node-delete-btn"
              size="small"
              :icon="Close"
              circle
              @click.stop="handleDeleteNode(data)"
            />
          </div>
        </template>
      </el-tree>
      
      <el-empty v-if="objectStore.objectCount === 0" description="暂无对象" :image-size="80">
        <el-button type="primary" size="small" @click="handleAddObject">添加对象</el-button>
      </el-empty>
    </div>
    
    <!-- 右键菜单 -->
    <div v-show="contextMenuVisible" 
         class="context-menu" 
         :style="{ left: contextMenuPos.x + 'px', top: contextMenuPos.y + 'px' }">
      <div class="menu-item" @click="handleEdit">
        <el-icon><Edit /></el-icon><span>编辑</span>
      </div>
      <div class="menu-item" @click="handleClone">
        <el-icon><CopyDocument /></el-icon><span>复制</span>
      </div>
      <el-divider style="margin: 4px 0" />
      <div class="menu-item danger" @click="handleDeleteMenu">
        <el-icon><Delete /></el-icon><span>删除</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, Plus, Delete, Edit, CopyDocument, Close,
  FolderOpened, Sunny, Location, Ship, Promotion, Aim, Camera, Connection
} from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'

const objectStore = useObjectStore()
const uiStore = useUIStore()

const searchQuery = ref('')
const treeRef = ref()
const contextMenuVisible = ref(false)
const contextMenuPos = ref({ x: 0, y: 0 })
const contextMenuObject = ref<any>(null)

// 搜索过滤
const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label?.toLowerCase().includes(value.toLowerCase())
}

watch(searchQuery, (val) => {
  treeRef.value?.filter(val)
})

// 图标映射
const iconMap: Record<string, any> = {
  'satellite': Sunny,
  'ground_station': Location,
  'ship': Ship,
  'aircraft': Promotion,
  'missile': Aim,
  'rocket': Promotion,
  'sensor': Camera,
  'antenna': Connection,
  'area_target': Location,
}

function getNodeIcon(type: string) {
  return iconMap[type] || Sunny
}

// 颜色映射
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
}

function getNodeColor(type: string) {
  return colorMap[type] || '#606266'
}

function statusClass(status: string) {
  return {
    '正常': 'status-normal',
    '异常': 'status-error',
    '未启动': 'status-pending',
    '离线': 'status-offline'
  }[status] || 'status-normal'
}

// 点击节点 - 选中对象
function handleNodeClick(data: any) {
  if (data.id?.startsWith('group-')) return
  objectStore.selectObject(data.id)
}

// 添加对象
function handleAddObject() {
  uiStore.openInsertDialog()
}

// 清空场景
function handleClearAll() {
  ElMessageBox.confirm('确定要清空所有对象吗？', '确认', { type: 'warning' })
    .then(() => {
      objectStore.clearAll()
      ElMessage.success('场景已清空')
    })
    .catch(() => {})
}

// 右键菜单
function handleContextMenu(event: MouseEvent, data: any) {
  if (data.id?.startsWith('group-')) return
  event.preventDefault()
  contextMenuObject.value = data
  contextMenuPos.value = { x: event.clientX, y: event.clientY }
  contextMenuVisible.value = true
}

function handleEdit() {
  contextMenuVisible.value = false
  ElMessage.info('编辑功能开发中')
}

function handleClone() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    const cloned = objectStore.cloneObject(contextMenuObject.value.id)
    if (cloned) {
      ElMessage.success(`已复制: ${cloned.name}`)
    }
  }
}

function handleDeleteMenu() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    deleteObject(contextMenuObject.value)
  }
}

// 删除按钮点击
function handleDeleteNode(data: any) {
  deleteObject(data)
}

// 删除对象
function deleteObject(data: any) {
  ElMessageBox.confirm(`确定删除「${data.label}」吗？`, '确认删除', { type: 'warning' })
    .then(() => {
      objectStore.deleteObject(data.id)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

function closeContextMenu() {
  contextMenuVisible.value = false
}

onMounted(() => {
  document.addEventListener('click', closeContextMenu)
})

onUnmounted(() => {
  document.removeEventListener('click', closeContextMenu)
})
</script>

<style scoped>
.object-tree-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.panel-header {
  padding: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.title-icon { color: #409eff; }

.header-actions { display: flex; gap: 4px; }

.search-box {
  padding: 10px 12px;
  border-bottom: 1px solid #e4e7ed;
}

.object-stats {
  padding: 8px 12px;
  display: flex;
  gap: 6px;
  border-bottom: 1px solid #e4e7ed;
}

.object-tree {
  flex: 1;
  overflow: auto;
  padding: 10px 12px;
}

.tree-node {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 2px 0;
}

.tree-node.is-group {
  font-weight: 500;
}

.node-icon {
  font-size: 16px;
}

.node-label {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}

.status-badge {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 6px;
}

.status-normal { background: #f0f9eb; color: #67c23a; }
.status-error { background: #fef0f0; color: #f56c6c; }
.status-pending { background: #ecf5ff; color: #409eff; }
.status-offline { background: #f4f4f5; color: #909399; }

/* 删除按钮 - 默认隐藏 */
.node-delete-btn {
  opacity: 0;
  transition: opacity 0.2s;
  padding: 2px !important;
  width: 20px !important;
  height: 20px !important;
}

.tree-node:hover .node-delete-btn {
  opacity: 1;
}

.context-menu {
  position: fixed;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  padding: 4px 0;
  z-index: 9999;
  min-width: 100px;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  cursor: pointer;
  font-size: 13px;
  color: #606266;
}

.menu-item:hover { background: #f5f7fa; }
.menu-item.danger { color: #f56c6c; }
.menu-item.danger:hover { background: #fef0f0; }

:deep(.el-tree-node__content) { height: 32px; }
</style>
