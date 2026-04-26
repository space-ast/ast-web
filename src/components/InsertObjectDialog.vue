<template>
  <el-dialog
    v-model="dialogVisible"
    title="插入对象"
    width="850px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="insert-dialog-content">
      <!-- 左侧：选择对象类型 -->
      <div class="left-panel">
        <div class="panel-header">选择一个插入对象</div>
        
        <!-- 想定对象 -->
        <div class="object-section">
          <div class="section-title">想定对象</div>
          <div class="object-grid">
            <div
              v-for="obj in scenarioObjects"
              :key="obj.type"
              class="object-item"
              :class="{ active: selectedObject === obj.type }"
              @click="selectObject(obj.type)"
            >
              <el-icon class="object-icon"><component :is="obj.icon" /></el-icon>
              <span class="object-name">{{ obj.name }}</span>
            </div>
          </div>
        </div>

        <!-- 附加对象 -->
        <div class="object-section">
          <div class="section-title">附加对象</div>
          <div class="object-grid additional-grid">
            <div
              v-for="obj in additionalObjects"
              :key="obj.type"
              class="object-item"
              :class="{ active: selectedObject === obj.type }"
              @click="selectObject(obj.type)"
            >
              <el-icon class="object-icon"><component :is="obj.icon" /></el-icon>
              <span class="object-name">{{ obj.name }}</span>
            </div>
          </div>
        </div>

        <!-- 中心天体 -->
        <div class="central-body-section">
          <span class="central-body-label">中心天体：</span>
          <el-select v-model="centralBody" size="small" style="width: 150px">
            <el-option label="地球" value="earth" />
            <el-option label="月球" value="moon" />
            <el-option label="火星" value="mars" />
            <el-option label="太阳" value="sun" />
          </el-select>
        </div>
      </div>

      <!-- 右侧：选择插入方式 -->
      <div class="right-panel">
        <div class="panel-header">选择插入方式</div>
        <div class="insert-methods">
          <div
            v-for="method in availableMethods"
            :key="method.type"
            class="method-item"
            :class="{ active: selectedMethod === method.type, disabled: method.disabled }"
            @click="!method.disabled && selectMethod(method.type)"
          >
            <el-icon class="method-icon"><component :is="method.icon" /></el-icon>
            <span class="method-name">{{ method.name }}</span>
          </div>
        </div>

        <!-- 插入方式说明 -->
        <div v-if="currentMethodDesc" class="method-description">
          <el-icon><InfoFilled /></el-icon>
          <span>{{ currentMethodDesc }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleInsert" :disabled="!selectedObject || !selectedMethod">
          插入...
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'

const objectStore = useObjectStore()
const uiStore = useUIStore()

const dialogVisible = computed({
  get: () => uiStore.insertDialogVisible,
  set: (val) => { if (!val) uiStore.closeInsertDialog() }
})

const selectedObject = ref<string | null>(null)
const selectedMethod = ref<string | null>(null)
const centralBody = ref<string>('earth')

// 对象类型定义
interface ObjectDefinition {
  type: string
  name: string
  icon: string
  insertMethods: string[]  // 支持的插入方式
  special?: string         // 特殊说明
}

// 想定对象列表
const scenarioObjects: ObjectDefinition[] = [
  { type: 'advanced_approach', name: '高级接近分析', icon: 'Compass', insertMethods: ['default'] },
  { type: 'aircraft', name: '飞机', icon: 'Promotion', insertMethods: ['default'] },
  { type: 'area_target', name: '区域目标', icon: 'Location', insertMethods: ['default', 'select_country'] },
  { type: 'chain', name: '链路', icon: 'Connection', insertMethods: ['default'] },
  { type: 'constellation', name: '集群', icon: 'StarFilled', insertMethods: ['default'] },
  { type: 'coverage', name: '覆盖定义', icon: 'Camera', insertMethods: ['default'] },
  { type: 'ground_station', name: '地面站', icon: 'OfficeBuilding', insertMethods: ['default', 'database', 'city_database'] },
  { type: 'vehicle', name: '车辆', icon: 'Van', insertMethods: ['default'] },
  { type: 'rocket', name: '火箭', icon: 'Promotion', insertMethods: ['default'] },
  { type: 'missile', name: '导弹', icon: 'Aim', insertMethods: ['default'] },
  { type: 'planet', name: '行星', icon: 'Moon', insertMethods: ['default'] },
  { type: 'satellite', name: '卫星', icon: 'Sunny', insertMethods: ['default', 'database', 'ephemeris_file', 'tle_file', 'orbit_wizard', 'stk_file'] },
  { type: 'satellite_constellation', name: '卫星集群', icon: 'StarFilled', insertMethods: ['default'] },
  { type: 'satellite_system', name: '卫星系统', icon: 'Cpu', insertMethods: ['default'] },
  { type: 'ship', name: '舰船', icon: 'Ship', insertMethods: ['default'] },
  { type: 'star', name: '恒星', icon: 'Sunny', insertMethods: ['default', 'database'] },
  { type: 'submarine', name: '潜艇', icon: 'Ship', insertMethods: ['default'] },
]

// 附加对象列表
const additionalObjects: ObjectDefinition[] = [
  { type: 'antenna', name: '天线', icon: 'Connection', insertMethods: ['default'], special: '需选择父对象' },
  { type: 'factor', name: '品质因子', icon: 'Timer', insertMethods: ['default'], special: '需绑定覆盖定义对象' },
  { type: 'receiver', name: '接收器', icon: 'Headset', insertMethods: ['default'], special: '需选择父对象' },
  { type: 'sensor', name: '传感器', icon: 'Camera', insertMethods: ['default'], special: '需选择父对象' },
  { type: 'transmitter', name: '发射器', icon: 'Notification', insertMethods: ['default'], special: '需选择父对象' },
]

// 所有插入方式定义
const allInsertMethods = [
  { type: 'default', name: '插入默认类型', icon: 'Plus', desc: '创建一个默认配置的对象' },
  { type: 'database', name: '从数据库', icon: 'Coin', desc: '从卫星数据库查询并导入对象' },
  { type: 'tle_file', name: '从TLE文件', icon: 'Document', desc: '从TLE轨道参数文件导入卫星对象' },
  { type: 'ephemeris_file', name: '从外部星历文件', icon: 'Document', desc: '从外部星历数据文件导入对象' },
  { type: 'stk_file', name: '从STK文件导入', icon: 'Document', desc: '从STK场景文件导入对象' },
  { type: 'orbit_wizard', name: '轨道生成向导', icon: 'Setting', desc: '通过轨道参数向导创建卫星' },
  { type: 'city_database', name: '从城市数据库', icon: 'OfficeBuilding', desc: '从城市数据库选择地面站位置' },
  { type: 'select_country', name: '选择国家和地区', icon: 'Location', desc: '选择国家或地区创建区域目标' },
]

// 根据选中对象动态计算可用插入方式
const availableMethods = computed(() => {
  if (!selectedObject.value) {
    return allInsertMethods.map(m => ({ ...m, disabled: true }))
  }
  
  const allObjects = [...scenarioObjects, ...additionalObjects]
  const obj = allObjects.find(o => o.type === selectedObject.value)
  
  if (!obj) {
    return allInsertMethods.map(m => ({ ...m, disabled: true }))
  }
  
  return allInsertMethods.map(method => ({
    ...method,
    disabled: !obj.insertMethods.includes(method.type)
  }))
})

// 当前方式说明
const currentMethodDesc = computed(() => {
  if (!selectedObject.value || !selectedMethod.value) return ''
  
  const allObjects = [...scenarioObjects, ...additionalObjects]
  const obj = allObjects.find(o => o.type === selectedObject.value)
  const method = allInsertMethods.find(m => m.type === selectedMethod.value)
  
  let desc = method?.desc || ''
  
  // 添加特殊说明
  if (obj?.special) {
    desc += `（${obj.special}）`
  }
  
  return desc
})

// 监听对象选择变化，重置插入方式
watch(selectedObject, (newType) => {
  if (newType) {
    const allObjects = [...scenarioObjects, ...additionalObjects]
    const obj = allObjects.find(o => o.type === newType)
    // 默认选择第一个可用方式
    if (obj && obj.insertMethods.length > 0) {
      selectedMethod.value = obj.insertMethods[0]
    }
  } else {
    selectedMethod.value = null
  }
})

function selectObject(type: string) {
  selectedObject.value = type
}

function selectMethod(method: string) {
  selectedMethod.value = method
}

function handleInsert() {
  if (!selectedObject.value || !selectedMethod.value) {
    ElMessage.warning('请选择对象类型和插入方式')
    return
  }

  const allObjects = [...scenarioObjects, ...additionalObjects]
  const obj = allObjects.find(o => o.type === selectedObject.value)
  
  switch (selectedMethod.value) {
    case 'default':
      insertDefaultObject()
      break
    case 'database':
    case 'city_database':
    case 'select_country':
    case 'tle_file':
    case 'ephemeris_file':
    case 'stk_file':
    case 'orbit_wizard':
      ElMessage.info(`${selectedMethod.value} 功能开发中...`)
      break
    default:
      ElMessage.info('功能开发中...')
  }
}

function insertDefaultObject() {
  const objName = getObjectName(selectedObject.value!) + '-01'
  
  objectStore.createObject(selectedObject.value as any, {
    name: objName,
    position: {
      longitude: 116.4,
      latitude: 39.9,
      altitude: 500000
    },
    metadata: {
      centralBody: centralBody.value
    }
  })
  
  ElMessage.success(`已插入对象: ${objName}`)
  handleClose()
}

function getObjectName(type: string): string {
  const allObjects = [...scenarioObjects, ...additionalObjects]
  const obj = allObjects.find(o => o.type === type)
  return obj?.name || type
}

function handleClose() {
  selectedObject.value = null
  selectedMethod.value = null
  centralBody.value = 'earth'
  uiStore.closeInsertDialog()
}
</script>

<style scoped>
.insert-dialog-content {
  display: flex;
  gap: 16px;
  height: 450px;
}

/* 左侧面板 */
.left-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #fafafa;
}

.panel-header {
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  border-bottom: 1px solid #e4e7ed;
  background: #fff;
}

.object-section {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
}

.section-title {
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 10px;
  padding-bottom: 6px;
  border-bottom: 1px solid #e4e7ed;
}

.object-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.additional-grid {
  grid-template-columns: repeat(3, 1fr);
}

.object-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
  border: 1px solid transparent;
}

.object-item:hover {
  background: #ecf5ff;
  border-color: #b3d8ff;
}

.object-item.active {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}

.object-item.active .object-icon,
.object-item.active .object-name {
  color: #fff;
}

.object-icon {
  font-size: 20px;
  color: #606266;
}

.object-name {
  font-size: 12px;
  color: #606266;
  text-align: center;
  line-height: 1.2;
}

.central-body-section {
  padding: 12px 16px;
  border-top: 1px solid #e4e7ed;
  background: #fff;
  display: flex;
  align-items: center;
  gap: 8px;
}

.central-body-label {
  font-size: 13px;
  color: #606266;
}

/* 右侧面板 */
.right-panel {
  width: 240px;
  display: flex;
  flex-direction: column;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  background: #fafafa;
}

.insert-methods {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
}

.method-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  margin-bottom: 8px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fff;
  border: 1px solid #e4e7ed;
}

.method-item:hover:not(.disabled) {
  background: #ecf5ff;
  border-color: #b3d8ff;
}

.method-item.active {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}

.method-item.active .method-icon,
.method-item.active .method-name {
  color: #fff;
}

.method-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  background: #f5f7fa;
}

.method-icon {
  font-size: 16px;
  color: #409eff;
}

.method-name {
  font-size: 13px;
  color: #303133;
  flex: 1;
}

.method-description {
  padding: 12px;
  border-top: 1px solid #e4e7ed;
  background: #fff;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}

.method-description .el-icon {
  margin-top: 2px;
  color: #409eff;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
