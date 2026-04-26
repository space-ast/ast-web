<template>
  <div class="left-panel" :style="{ width: width + 'px' }">
    <div class="panel-header">
      <h3>场景对象树</h3>
      <div class="header-actions">
        <el-button size="small" @click="handleAddObject" icon="Plus" circle title="添加对象" />
        <el-button size="small" @click="handleRefresh" icon="Refresh" circle title="刷新" />
        <el-button size="small" @click="$emit('toggle')" icon="Fold" />
      </div>
    </div>
    
    <div class="search-box">
      <el-input placeholder="搜索对象" v-model="searchQuery" prefix-icon="Search" clearable />
    </div>
    
    <div class="object-stats">
      <el-tag size="small">总数: {{ objectStore.objectCount }}</el-tag>
      <el-tag size="small" type="success">选中: {{ selectedCount }}</el-tag>
    </div>
    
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
            <span class="node-icon"><el-icon :color="getObjectColor(data.type)"><component :is="getObjectIcon(data.type)" /></el-icon></span>
            <span class="node-label">{{ node.label }}</span>
            <span v-if="data.status" class="status-badge" :class="data.status">{{ data.status }}</span>
          </span>
        </template>
      </el-tree>
      
      <el-empty v-if="!loading && objectStore.objectCount === 0" description="暂无对象，请点击添加按钮创建">
        <el-button type="primary" @click="handleAddObject">添加对象</el-button>
      </el-empty>
    </div>
    
    <div v-show="contextMenuVisible" class="context-menu" :style="{ left: contextMenuPos.x + 'px', top: contextMenuPos.y + 'px' }">
      <div class="menu-item" @click="handleEdit"><el-icon><Edit /></el-icon><span>编辑</span></div>
      <div class="menu-item" @click="handleClone"><el-icon><CopyDocument /></el-icon><span>复制</span></div>
      <el-divider style="margin: 4px 0" />
      <div class="menu-item danger" @click="handleDelete"><el-icon><Delete /></el-icon><span>删除</span></div>
    </div>
    
    <el-drawer v-model="propertyDrawerVisible" title="对象属性" direction="rtl" size="400px" :before-close="handlePropertyDrawerClose">
      <ObjectPropertyPanel v-if="editingObject" :object="editingObject" @update="handlePropertyUpdate" @close="propertyDrawerVisible = false" />
    </el-drawer>
  </div>
  
  <el-dialog v-model="deleteDialogVisible" title="确认删除" width="400px">
    <p>确定要删除对象「{{ deletingObjectName }}」吗？</p>
    <p v-if="hasChildren" style="color: #e6a23c; font-size: 13px;">该对象包含子对象，也将被一并删除。</p>
    <template #footer>
      <el-button @click="deleteDialogVisible = false">取消</el-button>
      <el-button type="danger" @click="confirmDelete">删除</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Fold, Plus, Refresh, Edit, CopyDocument, Delete, Link, CircleCheck, Compass, Bell, Folder, Coin, Guide, Histogram } from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'
import { eventBus, SystemEvents } from '../core/EventBus'
import type { SpaceObject } from '../core/ObjectBase'
import ObjectPropertyPanel from './ObjectPropertyPanel.vue'

const props = defineProps({ width: { type: Number, default: 300 } })
const emit = defineEmits(['toggle'])

const objectStore = useObjectStore()
const uiStore = useUIStore()

const treeRef = ref()
const searchQuery = ref('')
const loading = ref(false)
const selectedCount = ref(0)
const contextMenuVisible = ref(false)
const contextMenuPos = ref({ x: 0, y: 0 })
const contextMenuObjectId = ref<string | null>(null)
const propertyDrawerVisible = ref(false)
const editingObject = ref<SpaceObject | null>(null)
const deleteDialogVisible = ref(false)
const deletingObjectName = ref('')
const hasChildren = ref(false)

const treeData = computed(() => {
  const objects = objectStore.objectList
  const groups: Record<string, SpaceObject[]> = {}
  objects.forEach(obj => {
    const category = getObjectCategory(obj.type)
    if (!groups[category]) groups[category] = []
    groups[category].push(obj)
  })
  
  const rootNodes = [{ id: 'root', label: '当前任务场景', type: 'root', children: [] as any[] }]
  
  if (objectStore.centralBody) {
    const cb = objectStore.centralBody
    rootNodes[0].children.push({ id: cb.id, label: cb.name, type: cb.type, status: cb.status, object: cb, children: [] })
  }
  
  Object.keys(groups).forEach(category => {
    rootNodes[0].children.push({
      id: `category_${category}`,
      label: getCategoryLabel(category),
      type: 'category',
      children: groups[category].map(obj => ({ id: obj.id, label: obj.name, type: obj.type, status: obj.status, object: obj, children: [] }))
    })
  })
  
  return rootNodes
})

function getObjectCategory(type: string): string {
  if (['remote_sensing_satellite', 'communication_satellite', 'navigation_satellite', 'meteorological_satellite', 'earth_observation_satellite', 'technology_experiment_satellite'].includes(type)) return 'satellite'
  if (['lunar_probe', 'mars_probe', 'deep_space_probe'].includes(type)) return 'probe'
  if (['launch_vehicle', 'upper_stage', 'space_shuttle'].includes(type)) return 'launch_vehicle'
  if (['space_station', 'space_lab'].includes(type)) return 'space_station'
  if (['ground_station', 'tracking_station'].includes(type)) return 'ground_facility'
  if (type === 'celestial_body') return 'celestial_body'
  return 'additional'
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = { satellite: '卫星', probe: '探测器', launch_vehicle: '运载工具', space_station: '空间站', ground_facility: '地面设施', celestial_body: '天体', additional: '其他对象' }
  return labels[category] || category
}

function getObjectIcon(type: string) {
  const icons: Record<string, any> = {
    remote_sensing_satellite: Link, communication_satellite: Link, navigation_satellite: Link, meteorological_satellite: Link, earth_observation_satellite: Link, technology_experiment_satellite: Link,
    lunar_probe: Compass, mars_probe: Compass, deep_space_probe: Compass,
    launch_vehicle: Guide, upper_stage: Guide, space_shuttle: Guide,
    space_station: Bell, space_lab: Bell,
    ground_station: Folder, tracking_station: Folder,
    celestial_body: Coin, root: Folder, category: Folder,
  }
  return icons[type] || Folder
}

function getObjectColor(type: string): string {
  const colors: Record<string, string> = {
    remote_sensing_satellite: '#409EFF', communication_satellite: '#67C23A', navigation_satellite: '#E6A23C', meteorological_satellite: '#909399', earth_observation_satellite: '#F56C6C',
    lunar_probe: '#2196F3', mars_probe: '#FF5722', deep_space_probe: '#673AB7',
    launch_vehicle: '#795548', upper_stage: '#607D8B', space_shuttle: '#9E9E9E',
    space_station: '#00BCD4', space_lab: '#4CAF50',
    ground_station: '#8BC34A', tracking_station: '#FF9800',
    celestial_body: '#4FC3F7',
  }
  return colors[type] || '#409EFF'
}

watch(searchQuery, (val) => { treeRef.value?.filter(val) })
function filterNode(value: string, data: any) { if (!value) return true; return data.label?.toLowerCase().includes(value.toLowerCase()) }

function handleNodeClick(data: any) {
  if (data.id === 'root' || data.id?.startsWith('category_')) return
  objectStore.selectObject(data.id)
  const obj = objectStore.getObject(data.id)
  if (obj) eventBus.emit(SystemEvents.TREE_NODE_CLICK, obj)
}

function handleContextMenu(event: MouseEvent, data: any) {
  if (data.id === 'root' || data.id?.startsWith('category_')) return
  event.preventDefault()
  contextMenuObjectId.value = data.id
  contextMenuPos.value = { x: event.clientX, y: event.clientY }
  contextMenuVisible.value = true
}

function hideContextMenu() { contextMenuVisible.value = false; contextMenuObjectId.value = null }

function allowDrag(node: any) { return node.data.id !== 'root' && !node.data.id?.startsWith('category_') }
function allowDrop(draggingNode: any, dropNode: any, type: string) { return type === 'inner' && dropNode.data.id !== 'root' && !dropNode.data.id?.startsWith('category_') }
function handleDragEnd(draggingNode: any, dropNode: any, type: string) {
  if (type === 'inner' && draggingNode.data.id && dropNode.data.id) {
    objectStore.addChildToObject(dropNode.data.id, draggingNode.data.id)
    ElMessage.success('已将对象移入目标')
  }
}

function handleAddObject() { uiStore.openInsertDialog() }
function handleRefresh() { loading.value = true; setTimeout(() => { loading.value = false; ElMessage.success('已刷新') }, 500) }

function handleEdit() {
  if (!contextMenuObjectId.value) return
  const obj = objectStore.getObject(contextMenuObjectId.value)
  if (obj) { editingObject.value = obj; propertyDrawerVisible.value = true }
  hideContextMenu()
}

function handleClone() {
  if (!contextMenuObjectId.value) return
  const cloned = objectStore.cloneObject(contextMenuObjectId.value)
  if (cloned) ElMessage.success(`已复制对象: ${cloned.name}`)
  hideContextMenu()
}

function handleDelete() {
  if (!contextMenuObjectId.value) return
  const obj = objectStore.getObject(contextMenuObjectId.value)
  if (obj) { deletingObjectName.value = obj.name; hasChildren.value = obj.children.length > 0; deleteDialogVisible.value = true }
  hideContextMenu()
}

function confirmDelete() {
  if (contextMenuObjectId.value) { objectStore.deleteObject(contextMenuObjectId.value); ElMessage.success('已删除对象') }
  deleteDialogVisible.value = false
  contextMenuObjectId.value = null
}

function handlePropertyUpdate(updates: any) {
  if (contextMenuObjectId.value) { objectStore.updateObject(contextMenuObjectId.value, updates); ElMessage.success('属性已更新') }
}

function handlePropertyDrawerClose() { propertyDrawerVisible.value = false; editingObject.value = null }

onMounted(() => {
  document.addEventListener('click', hideContextMenu)
  eventBus.on(SystemEvents.OBJECT_SELECTED, (obj: SpaceObject | null) => { selectedCount.value = obj ? 1 : 0 })
})
onUnmounted(() => { document.removeEventListener('click', hideContextMenu) })
</script>

<style scoped>
.left-panel { background-color: #f5f5f5; border-right: 1px solid #e0e0e0; display: flex; flex-direction: column; transition: width 0.3s ease; }
.panel-header { padding: 10px; border-bottom: 1px solid #e0e0e0; display: flex; justify-content: space-between; align-items: center; background-color: #fff; }
.panel-header h3 { margin: 0; font-size: 16px; font-weight: 500; }
.header-actions { display: flex; gap: 4px; }
.search-box { padding: 10px; background-color: #fff; border-bottom: 1px solid #e0e0e0; }
.object-stats { padding: 8px 10px; display: flex; gap: 8px; background: #fff; border-bottom: 1px solid #e0e0e0; }
.object-tree { flex: 1; overflow: auto; padding: 10px; background: #fff; }
.tree-node { display: flex; align-items: center; gap: 8px; width: 100%; }
.node-icon { display: flex; align-items: center; }
.node-label { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.status-badge { font-size: 11px; padding: 2px 6px; border-radius: 8px; white-space: nowrap; }
.status-badge.正常 { background-color: #f0f9eb; color: #67c23a; border: 1px solid #e1f3d8; }
.status-badge.异常 { background-color: #fef0f0; color: #f56c6c; border: 1px solid #fbc4c4; }
.status-badge.未启动 { background-color: #ecf5ff; color: #409eff; border: 1px solid #d9ecff; }
.context-menu { position: fixed; background: #fff; border: 1px solid #e4e4e7; border-radius: 4px; box-shadow: 0 2px 12px rgba(0,0,0,0.1); padding: 4px 0; z-index: 9999; min-width: 120px; }
.menu-item { display: flex; align-items: center; gap: 8px; padding: 8px 16px; cursor: pointer; font-size: 14px; transition: background 0.2s; }
.menu-item:hover { background: #f5f7fa; }
.menu-item.danger { color: #f56c6c; }
.menu-item.danger:hover { background: #fef0f0; }
:deep(.el-tree-node__content) { cursor: pointer; }
:deep(.el-tree-node.is-dragging .el-tree-node__content) { opacity: 0.5; }
:deep(.el-tree-node.is-drop-inner .el-tree-node__content) { background: #ecf5ff; }
</style>
