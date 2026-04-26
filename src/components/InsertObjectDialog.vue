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
              @click="selectObject(obj)"
            >
              <el-icon class="object-icon"><component :is="obj.icon" /></el-icon>
              <span class="object-name">{{ obj.name }}</span>
            </div>
          </div>
        </div>

        <!-- 附加对象 -->
        <div class="object-section">
          <div class="section-title">附加对象</div>
          <div class="object-grid">
            <div
              v-for="obj in additionalObjects"
              :key="obj.type"
              class="object-item"
              :class="{ active: selectedObject === obj.type }"
              @click="selectObject(obj)"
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
            v-for="method in insertMethods"
            :key="method.type"
            class="method-item"
            :class="{ active: selectedMethod === method.type }"
            @click="selectMethod(method.type)"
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
        <el-button type="primary" @click="handleInsert" :disabled="!selectedObject">
          插入...
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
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
const selectedMethod = ref<string>('default')
const centralBody = ref<string>('earth')

// 想定对象列表 - 使用字符串图标名（全局注册）
const scenarioObjects = [
  { type: 'advanced_approach', name: '高级接近分析', icon: 'Compass' },
  { type: 'aircraft', name: '飞机', icon: 'Promotion' },
  { type: 'area_target', name: '区域目标', icon: 'Location' },
  { type: 'chain', name: '链路', icon: 'Connection' },
  { type: 'constellation', name: '集群', icon: 'StarFilled' },
  { type: 'coverage', name: '覆盖定义', icon: 'Camera' },
  { type: 'ground_station', name: '地面站', icon: 'OfficeBuilding' },
  { type: 'vehicle', name: '车辆', icon: 'Van' },
  { type: 'rocket', name: '火箭', icon: 'Promotion' },
  { type: 'missile', name: '导弹', icon: 'Aim' },
  { type: 'planet', name: '行星', icon: 'Moon' },
  { type: 'satellite', name: '卫星', icon: 'Sunny' },
  { type: 'satellite_constellation', name: '卫星集群', icon: 'StarFilled' },
  { type: 'satellite_system', name: '卫星系统', icon: 'Cpu' },
  { type: 'ship', name: '舰船', icon: 'Ship' },
  { type: 'star', name: '恒星', icon: 'Sunny' },
  { type: 'submarine', name: '潜艇', icon: 'Ship' },
]

// 附加对象列表
const additionalObjects = [
  { type: 'antenna', name: '天线', icon: 'Connection' },
  { type: 'factor', name: '品质因子', icon: 'Timer' },
  { type: 'receiver', name: '接收器', icon: 'Headset' },
  { type: 'sensor', name: '传感器', icon: 'Camera' },
  { type: 'transmitter', name: '发射器', icon: 'Notification' },
]

// 插入方式列表
const insertMethods = [
  { type: 'tle_file', name: '从编目文件(TLE/CTLE/AOE)', icon: 'Document', desc: '从TLE轨道参数文件导入卫星对象' },
  { type: 'ephemeris_file', name: '从外部星历文件', icon: 'Document', desc: '从外部星历数据文件导入对象' },
  { type: 'stk_file', name: '从STK文件', icon: 'Document', desc: '从STK场景文件导入对象' },
  { type: 'database', name: '从数据库', icon: 'Coin', desc: '从卫星数据库查询并导入对象' },
  { type: 'default', name: '插入默认类型', icon: 'Plus', desc: '创建一个默认配置的对象' },
  { type: 'orbit_wizard', name: '轨道生成向导', icon: 'Setting', desc: '通过轨道参数向导创建卫星' },
]

const currentMethodDesc = computed(() => {
  const method = insertMethods.find(m => m.type === selectedMethod.value)
  return method?.desc || ''
})

function selectObject(obj: any) {
  selectedObject.value = obj.type
}

function selectMethod(method: string) {
  selectedMethod.value = method
}

function handleInsert() {
  if (!selectedObject.value) {
    ElMessage.warning('请选择要插入的对象类型')
    return
  }

  // 根据插入方式执行不同逻辑
  switch (selectedMethod.value) {
    case 'default':
      insertDefaultObject()
      break
    case 'tle_file':
      ElMessage.info('TLE文件导入功能开发中...')
      break
    case 'orbit_wizard':
      ElMessage.info('轨道生成向导功能开发中...')
      break
    default:
      ElMessage.info(`${selectedMethod.value} 功能开发中...`)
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
  selectedMethod.value = 'default'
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

.method-item:hover {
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
