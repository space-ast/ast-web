<template>
  <div class="property-panel">
    <div class="section">
      <div class="section-header">
        <span class="section-title">基本信息</span>
        <el-tag size="small" :type="getStatusType(object.status)">{{ object.status }}</el-tag>
      </div>
      <el-form label-position="top" class="property-form">
        <el-form-item label="对象ID"><el-input :model-value="object.id" disabled size="small" /></el-form-item>
        <el-form-item label="对象名称">
          <el-input v-model="formData.name" size="small" @change="handleFieldChange('name', formData.name)" />
        </el-form-item>
        <el-form-item label="对象类型"><el-input :model-value="typeMetadata?.name || object.type" disabled size="small" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="formData.status" size="small" @change="handleFieldChange('status', formData.status)">
            <el-option label="正常" value="正常" /><el-option label="异常" value="异常" />
            <el-option label="未启动" value="未启动" /><el-option label="离线" value="离线" />
          </el-select>
        </el-form-item>
      </el-form>
    </div>

    <div class="section">
      <div class="section-header">
        <span class="section-title">位置信息</span>
        <el-button size="small" text type="primary" @click="handleLocateOnMap"><el-icon><Location /></el-icon>定位</el-button>
      </div>
      <el-form label-position="top" class="property-form">
        <el-form-item label="经度 (°)"><el-input-number v-model="formData.position.longitude" :min="-180" :max="180" :step="0.1" controls-position="right" size="small" style="width: 100%" @change="handlePositionChange" /></el-form-item>
        <el-form-item label="纬度 (°)"><el-input-number v-model="formData.position.latitude" :min="-90" :max="90" :step="0.1" controls-position="right" size="small" style="width: 100%" @change="handlePositionChange" /></el-form-item>
        <el-form-item label="高度 (m)"><el-input-number v-model="formData.position.altitude" :min="0" :step="100" controls-position="right" size="small" style="width: 100%" @change="handlePositionChange" /></el-form-item>
        <div class="position-display"><span class="label">当前位置:</span><span class="value">{{ formData.position.longitude.toFixed(4) }}°, {{ formData.position.latitude.toFixed(4) }}°, {{ formData.position.altitude.toFixed(0) }}m</span></div>
      </el-form>
    </div>

    <div class="section" v-if="typeMetadata?.properties?.length">
      <div class="section-header"><span class="section-title">类型属性</span></div>
      <el-form label-position="top" class="property-form">
        <el-form-item v-for="prop in typeMetadata.properties" :key="prop.key" :label="`${prop.name}${prop.unit ? ' (' + prop.unit + ')' : ''}`">
          <el-select v-if="prop.type === 'select'" v-model="formData.metadata[prop.key]" size="small" style="width: 100%" @change="handleMetadataChange(prop.key, formData.metadata[prop.key])">
            <el-option v-for="opt in prop.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-input-number v-else-if="prop.type === 'number'" v-model="formData.metadata[prop.key]" :min="prop.min" :max="prop.max" :step="1" controls-position="right" size="small" style="width: 100%" @change="handleMetadataChange(prop.key, formData.metadata[prop.key])" />
          <el-input v-else v-model="formData.metadata[prop.key]" size="small" @change="handleMetadataChange(prop.key, formData.metadata[prop.key])" />
        </el-form-item>
      </el-form>
    </div>

    <div class="section" v-if="object.orbit">
      <div class="section-header"><span class="section-title">轨道参数</span></div>
      <el-form label-position="top" class="property-form">
        <el-form-item label="半长轴 (m)"><el-input-number :model-value="object.orbit.semiMajorAxis" disabled size="small" style="width: 100%" /></el-form-item>
        <el-form-item label="离心率"><el-input-number :model-value="object.orbit.eccentricity" :step="0.01" disabled size="small" style="width: 100%" /></el-form-item>
        <el-form-item label="轨道倾角 (°)"><el-input-number :model-value="object.orbit.inclination" :min="0" :max="180" disabled size="small" style="width: 100%" /></el-form-item>
      </el-form>
    </div>

    <div class="section">
      <div class="section-header"><span class="section-title">时间信息</span></div>
      <div class="time-info">
        <div class="time-item"><span class="label">创建时间:</span><span class="value">{{ formatTime(object.createdAt) }}</span></div>
        <div class="time-item"><span class="label">更新时间:</span><span class="value">{{ formatTime(object.updatedAt) }}</span></div>
      </div>
    </div>

    <div class="actions">
      <el-button type="primary" size="small" @click="handleSave">保存修改</el-button>
      <el-button size="small" @click="handleReset">重置</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue'
import { Location } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { SpaceObject } from '../core/ObjectBase'
import { objectRegistry } from '../core/ObjectRegistry'
import type { ObjectStatus, Position } from '../core/ObjectBase'
import { eventBus, SystemEvents } from '../core/EventBus'

const props = defineProps<{ object: SpaceObject }>()
const emit = defineEmits(['update', 'close'])

const formData = reactive({
  name: '', status: '正常' as ObjectStatus, position: { longitude: 0, latitude: 0, altitude: 0 } as Position, metadata: {} as Record<string, any>,
})

const typeMetadata = computed(() => objectRegistry.getTypeMetadata(props.object.type))

function initFormData() {
  formData.name = props.object.name
  formData.status = props.object.status
  formData.position = { ...props.object.position }
  formData.metadata = { ...props.object.metadata }
}

watch(() => props.object, () => { initFormData() }, { immediate: true, deep: true })

function getStatusType(status: ObjectStatus): any { const types: Record<ObjectStatus, any> = { '正常': 'success', '异常': 'danger', '未启动': 'warning', '离线': 'info' }; return types[status] }
function formatTime(timestamp: number): string { return new Date(timestamp).toLocaleString('zh-CN') }
function handleFieldChange(field: string, value: any) {}
function handlePositionChange() { eventBus.emit(SystemEvents.OBJECT_UPDATED, props.object) }
function handleMetadataChange(key: string, value: any) { formData.metadata[key] = value }
function handleLocateOnMap() { eventBus.emit(SystemEvents.CESIUM_FLYTO, props.object) }
function handleSave() { emit('update', { name: formData.name, status: formData.status, position: formData.position, metadata: formData.metadata }) }
function handleReset() { initFormData(); ElMessage.info('已重置') }
</script>

<style scoped>
.property-panel { height: 100%; overflow-y: auto; padding: 0 16px 16px; }
.section { margin-bottom: 20px; padding-bottom: 16px; border-bottom: 1px solid #ebeef5; }
.section:last-of-type { border-bottom: none; }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.section-title { font-size: 14px; font-weight: 500; color: #303133; }
.property-form :deep(.el-form-item) { margin-bottom: 12px; }
.property-form :deep(.el-form-item__label) { font-size: 12px; color: #606266; padding: 0 0 4px 0; }
.position-display { margin-top: 8px; padding: 8px; background: #f5f7fa; border-radius: 4px; font-size: 12px; }
.position-display .label { color: #909399; }
.position-display .value { color: #303133; margin-left: 8px; font-family: monospace; }
.time-info { display: flex; flex-direction: column; gap: 8px; }
.time-item { display: flex; align-items: center; font-size: 13px; }
.time-item .label { color: #909399; width: 80px; }
.time-item .value { color: #606266; }
.actions { display: flex; gap: 12px; padding-top: 16px; border-top: 1px solid #ebeef5; }
.actions .el-button { flex: 1; }
</style>
