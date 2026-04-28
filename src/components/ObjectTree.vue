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
      >
        <template #default="{ node, data }">
          <div class="tree-node" :class="getNodeClass(data)">
            <el-icon class="node-icon" :style="{ color: getNodeColor(data) }">
              <component :is="getNodeIcon(data)" />
            </el-icon>
            <span class="node-label">{{ node.label }}</span>
            <span v-if="data.status && isObjectNode(data)" 
                  class="status-badge" 
                  :class="statusClass(data.status)">
              {{ data.status }}
            </span>
            <!-- 删除按钮 - 仅对象节点显示 -->
            <el-button
              v-if="isObjectNode(data)"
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
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Search, Plus, Delete, Close,
  FolderOpened, Sunny, Location, Ship, Promotion, Aim, Camera, Connection, Moon
} from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'

const objectStore = useObjectStore()
const uiStore = useUIStore()

const searchQuery = ref('')
const treeRef = ref()

// 搜索过滤
const filterNode = (value: string, data: any) => {
  if (!value) return true
  return data.label?.toLowerCase().includes(value.toLowerCase())
}

watch(searchQuery, (val) => {
  treeRef.value?.filter(val)
})

// 判断节点类型
function isCentralBodyNode(data: any): boolean {
  return data.id?.startsWith('central-')
}

function isTypeGroupNode(data: any): boolean {
  return data.id?.includes('-') && !data.id?.startsWith('central-') && !isObjectNode(data)
}

function isObjectNode(data: any): boolean {
  // 对象节点：id 不以 central- 开头，不包含 -（类型分组），且没有 children
  return !data.id?.startsWith('central-') && !data.id?.includes('-') && !data.children
}

function getNodeClass(data: any): string[] {
  const classes: string[] = []
  if (isCentralBodyNode(data)) classes.push('is-central-body')
  if (isTypeGroupNode(data)) classes.push('is-type-group')
  if (isObjectNode(data)) classes.push('is-object')
  return classes
}

// 图标映射
function getNodeIcon(data: any) {
  if (isCentralBodyNode(data)) {
    const centralBody = data.centralBody
    if (centralBody === 'moon') return Moon
    if (centralBody === 'mars') return Sunny
    return Sunny
  }
  if (isTypeGroupNode(data)) return FolderOpened
  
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
  return iconMap[data.type] || Sunny
}

// 颜色映射
function getNodeColor(data: any): string {
  if (isCentralBodyNode(data)) {
    const colorMap: Record<string, string> = {
      'earth': '#409eff',
      'moon': '#909399',
      'mars': '#f56c6c',
    }
    return colorMap[data.centralBody] || '#606266'
  }
  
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
  return colorMap[data.type] || '#606266'
}

function statusClass(status: string) {
  return {
    '正常': 'status-normal',
    '异常': 'status-error',
    '未启动': 'status-pending',
    '离线': 'status-offline'
  }[status] || 'status-normal'
}

// 点击节点
function handleNodeClick(data: any) {
  if (!isObjectNode(data)) return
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

// 删除按钮
function handleDeleteNode(data: any) {
  ElMessageBox.confirm(`确定删除「${data.label}」吗？`, '确认删除', { type: 'warning' })
    .then(() => {
      objectStore.deleteObject(data.id)
      ElMessage.success('已删除')
    })
    .catch(() => {})
}

onMounted(() => {})
onUnmounted(() => {})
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

.tree-node.is-central-body { font-weight: 600; }
.tree-node.is-type-group { font-weight: 500; color: #606266; }

.node-icon { font-size: 16px; }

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

:deep(.el-tree-node__content) { height: 32px; }
</style>
