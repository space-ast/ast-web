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
        <el-tooltip content="刷新" placement="bottom">
          <el-button size="small" @click="handleRefresh" :icon="Refresh" circle />
        </el-tooltip>
      </div>
    </div>
    
    <!-- 搜索框 -->
    <div class="search-box">
      <el-input placeholder="搜索对象..." v-model="searchQuery" :prefix-icon="Search" clearable size="small" />
    </div>
    
    <!-- 对象统计 -->
    <div class="object-stats">
      <el-tag size="small" type="info">总数: {{ objectStore.objectCount }}</el-tag>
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
      
      <el-empty v-if="!loading && objectStore.objectCount === 0" description="暂无对象" :image-size="80">
        <el-button type="primary" size="small" @click="handleAddObject">添加对象</el-button>
      </el-empty>
    </div>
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
import { Search, Plus, Refresh, Edit, CopyDocument, Delete, Link, Bell, Folder, FolderOpened, Coin, Guide, Grid, Monitor, Location, Opportunity, Timer } from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'
import ObjectPropertyPanel from './ObjectPropertyPanel.vue'

const objectStore = useObjectStore()
const uiStore = useUIStore()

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

const treeData = computed(() => objectStore.treeData)

const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label?.toLowerCase().includes(value.toLowerCase())
}

watch(searchQuery, (val) => {
  treeRef.value?.filter(val)
})

const iconMap: Record<string, any> = {
  'satellite': Opportunity, 'constellation': Grid, 'ground_station': Location,
  'sensor': Monitor, 'antenna': Bell, 'facility': Folder, 'region': Guide,
  'orbit': Coin, 'target': Opportunity, 'task': Timer, 'default': Link
}

function getObjectIcon(type: string) {
  return iconMap[type] || iconMap['default']
}

const colorMap: Record<string, string> = {
  'satellite': '#409eff', 'constellation': '#67c23a', 'ground_station': '#e6a23c',
  'sensor': '#f56c6c', 'antenna': '#909399', 'facility': '#b37feb', 'region': '#13c2c2',
  'orbit': '#722ed1', 'target': '#eb2f96', 'task': '#faad14', 'default': '#606266'
}

function getObjectColor(type: string) {
  return colorMap[type] || colorMap['default']
}

function handleAddObject() { uiStore.openInsertDialog() }

function handleRefresh() {
  loading.value = true
  setTimeout(() => { loading.value = false; ElMessage.success('刷新成功') }, 500)
}

function handleNodeClick(data: any) {
  objectStore.selectObject(data.id)
  selectedCount.value = 1
}

function handleContextMenu(event: MouseEvent, data: any) {
  event.preventDefault()
  contextMenuObject.value = data
  contextMenuPos.value = { x: event.clientX, y: event.clientY }
  contextMenuVisible.value = true
}

function handleEdit() {
  contextMenuVisible.value = false
  editingObject.value = contextMenuObject.value
  propertyDrawerVisible.value = true
}

function handleClone() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    objectStore.cloneObject(contextMenuObject.value.id)
    ElMessage.success('对象已复制')
  }
}

function handleDelete() {
  contextMenuVisible.value = false
  if (contextMenuObject.value) {
    deletingObjectName.value = contextMenuObject.value.label || contextMenuObject.value.name
    hasChildren.value = contextMenuObject.value.children?.length > 0
    deleteDialogVisible.value = true
  }
}

function confirmDelete() {
  if (contextMenuObject.value) {
    objectStore.removeObject(contextMenuObject.value.id)
    ElMessage.success('对象已删除')
  }
  deleteDialogVisible.value = false
}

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

const allowDrop = (draggingNode: any, dropNode: any, type: string) => {
  return type !== 'inner' || dropNode.data.type === 'folder' || dropNode.data.type === 'constellation'
}

const allowDrag = () => true

const handleDragEnd = (draggingNode: any) => {
  ElMessage.success('移动成功: ' + draggingNode.data.label)
}

function closeContextMenu() { contextMenuVisible.value = false }

onMounted(() => { document.addEventListener('click', closeContextMenu) })
onUnmounted(() => { document.removeEventListener('click', closeContextMenu) })
</script>

<style scoped>
.object-tree-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-right: 1px solid #e4e7ed;
}

.panel-header {
  padding: 12px 12px;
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
.header-actions .el-button { border-color: #e4e7ed; }

.search-box {
  padding: 10px 12px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.object-stats {
  padding: 8px 12px;
  display: flex;
  gap: 6px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.object-tree {
  flex: 1;
  overflow: auto;
  padding: 10px 12px;
  background: #fff;
}

.tree-node { display: flex; align-items: center; gap: 6px; width: 100%; }
.node-icon { display: flex; align-items: center; }
.node-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; }
.status-badge { font-size: 10px; padding: 1px 5px; border-radius: 6px; white-space: nowrap; }
.status-badge.正常 { background-color: #f0f9eb; color: #67c23a; }
.status-badge.异常 { background-color: #fef0f0; color: #f56c6c; }
.status-badge.未启动 { background-color: #ecf5ff; color: #409eff; }

.context-menu {
  position: fixed;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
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

:deep(.el-tree-node__content) { cursor: pointer; height: 28px; }
:deep(.el-tree-node.is-dragging .el-tree-node__content) { opacity: 0.5; }
:deep(.el-tree-node.is-drop-inner .el-tree-node__content) { background: #ecf5ff; }
</style>
