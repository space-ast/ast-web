<template>
  <el-dialog v-model="dialogVisible" title="插入对象" width="900px" :close-on-click-modal="false" @close="handleClose">
    <div class="insert-dialog">
      <el-tabs v-model="insertMode" class="insert-tabs">
        <el-tab-pane label="手动插入" name="manual">
          <div class="manual-insert">
            <div class="section">
              <h4>选择对象类型</h4>
              <div class="type-grid">
                <div v-for="category in objectCategories" :key="category.name" class="type-category">
                  <div class="category-header">{{ category.label }}</div>
                  <div class="category-items">
                    <div v-for="type in category.types" :key="type.type" class="type-item" :class="{ active: selectedType === type.type }" @click="selectType(type.type)">
                      <span>{{ type.name }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="section" v-if="selectedType">
              <h4>配置参数</h4>
              <el-form :model="objectConfig" label-width="100px" class="config-form">
                <el-form-item label="对象名称"><el-input v-model="objectConfig.name" placeholder="请输入对象名称" /></el-form-item>
                <el-form-item label="中心天体">
                  <el-select v-model="objectConfig.centralBody" placeholder="选择中心天体" style="width: 100%">
                    <el-option label="地球" value="earth" /><el-option label="月球" value="moon" /><el-option label="火星" value="mars" />
                  </el-select>
                </el-form-item>
                <el-form-item label="经度"><el-input-number v-model="objectConfig.longitude" :min="-180" :max="180" :step="0.1" style="width: 100%" /></el-form-item>
                <el-form-item label="纬度"><el-input-number v-model="objectConfig.latitude" :min="-90" :max="90" :step="0.1" style="width: 100%" /></el-form-item>
                <el-form-item label="高度(m)"><el-input-number v-model="objectConfig.altitude" :min="0" :step="100" style="width: 100%" /></el-form-item>
                <template v-for="prop in currentTypeMetadata?.properties" :key="prop.key">
                  <el-form-item :label="prop.name">
                    <el-select v-if="prop.type === 'select'" v-model="objectConfig.metadata[prop.key]" style="width: 100%">
                      <el-option v-for="opt in prop.options" :key="opt.value" :label="opt.label" :value="opt.value" />
                    </el-select>
                    <el-input-number v-else-if="prop.type === 'number'" v-model="objectConfig.metadata[prop.key]" :min="prop.min" :max="prop.max" style="width: 100%" />
                    <el-input v-else v-model="objectConfig.metadata[prop.key]" :placeholder="`请输入${prop.name}`" />
                    <span v-if="prop.unit" class="unit">{{ prop.unit }}</span>
                  </el-form-item>
                </template>
              </el-form>
            </div>

            <div class="section">
              <h4>快速预设</h4>
              <div class="preset-list">
                <el-card v-for="preset in presetList" :key="preset.name" class="preset-card" shadow="hover" @click="applyPreset(preset)">
                  <div class="preset-name">{{ preset.name }}</div>
                  <div class="preset-count">{{ preset.objects.length }} 个对象</div>
                </el-card>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="AI智能插入" name="ai">
          <div class="ai-insert">
            <div class="ai-prompt">
              <h4>描述你的需求</h4>
              <el-input v-model="aiPrompt" type="textarea" :rows="4" placeholder="例如：创建一个包含3颗遥感卫星的低轨星座，分布在不同轨道面上" />
              <div class="ai-hint"><el-icon><InfoFilled /></el-icon><span>AI将根据您的描述自动创建对象配置</span></div>
            </div>
            <div class="ai-examples">
              <h4>示例指令</h4>
              <div class="example-list">
                <el-tag v-for="example in aiExamples" :key="example.text" class="example-tag" @click="aiPrompt = example.text">{{ example.text }}</el-tag>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleInsert" :disabled="!selectedType && insertMode === 'manual'">插入</el-button>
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
import { objectRegistry } from '../core/ObjectRegistry'
import { eventBus, SystemEvents } from '../core/EventBus'

const objectStore = useObjectStore()
const uiStore = useUIStore()

const dialogVisible = computed({
  get: () => uiStore.insertDialogVisible,
  set: (val) => { if (!val) uiStore.closeInsertDialog() }
})

const insertMode = ref<'manual' | 'ai'>('manual')
const aiPrompt = ref('')
const selectedType = ref<string | null>(null)
const objectConfig = ref({ name: '', centralBody: 'earth', longitude: 0, latitude: 0, altitude: 35786000, metadata: {} as Record<string, any> })

const objectCategories = [
  { name: 'satellite', label: '卫星类', types: [
    { type: 'remote_sensing_satellite', name: '遥感卫星' }, { type: 'communication_satellite', name: '通信卫星' },
    { type: 'navigation_satellite', name: '导航卫星' }, { type: 'meteorological_satellite', name: '气象卫星' },
    { type: 'earth_observation_satellite', name: '对地观测卫星' }, { type: 'technology_experiment_satellite', name: '技术试验卫星' },
  ]},
  { name: 'probe', label: '探测器类', types: [
    { type: 'lunar_probe', name: '月球探测器' }, { type: 'mars_probe', name: '火星探测器' }, { type: 'deep_space_probe', name: '深空探测器' },
  ]},
  { name: 'launch_vehicle', label: '运载工具', types: [
    { type: 'launch_vehicle', name: '运载火箭' }, { type: 'upper_stage', name: '上面级' }, { type: 'space_shuttle', name: '航天飞机' },
  ]},
  { name: 'space_station', label: '空间站类', types: [
    { type: 'space_station', name: '空间站' }, { type: 'space_lab', name: '空间实验室' },
  ]},
  { name: 'ground_facility', label: '地面设施', types: [
    { type: 'ground_station', name: '地面站' }, { type: 'tracking_station', name: '跟踪站' },
  ]},
  { name: 'celestial_body', label: '天体', types: [
    { type: 'celestial_body', name: '中心天体' },
  ]},
]

const presetList = computed(() => objectRegistry.getPresetConfigurations())
const aiExamples = [
  { text: '创建一个包含5颗遥感卫星的低轨星座' },
  { text: '添加一个火星探测器和一个地面站' },
  { text: '部署一个GEO通信卫星星座，3颗卫星均匀分布' },
]

const currentTypeMetadata = computed(() => { if (!selectedType.value) return null; return objectRegistry.getTypeMetadata(selectedType.value as any) })

watch(selectedType, (newType) => {
  if (newType) {
    const metadata = objectRegistry.getTypeMetadata(newType as any)
    if (metadata) {
      objectConfig.value.name = metadata.name + '-01'
      objectConfig.value.metadata = {}
      metadata.properties.forEach((prop: any) => { if (prop.defaultValue !== undefined) objectConfig.value.metadata[prop.key] = prop.defaultValue })
      setDefaultPosition(newType)
    }
  }
})

function setDefaultPosition(type: string) {
  switch (type) {
    case 'ground_station': case 'tracking_station': objectConfig.value.altitude = 0; objectConfig.value.latitude = 39.9; objectConfig.value.longitude = 116.4; break
    case 'celestial_body': objectConfig.value.altitude = 0; objectConfig.value.latitude = 0; objectConfig.value.longitude = 0; break
    default: objectConfig.value.altitude = 500000; objectConfig.value.latitude = 0; objectConfig.value.longitude = 0
  }
}

function selectType(type: string) { selectedType.value = type }

function applyPreset(preset: any) {
  preset.objects.forEach((config: any) => { objectStore.createObject(config.type as any, config.options as any) })
  ElMessage.success(`已加载预设: ${preset.name}`)
  handleClose()
}

function handleInsert() {
  if (insertMode.value === 'manual') {
    if (!selectedType.value) { ElMessage.warning('请选择对象类型'); return }
    objectStore.createObject(selectedType.value as any, { name: objectConfig.value.name, position: { longitude: objectConfig.value.longitude, latitude: objectConfig.value.latitude, altitude: objectConfig.value.altitude }, metadata: objectConfig.value.metadata })
    ElMessage.success(`已插入对象: ${objectConfig.value.name}`)
    handleClose()
  } else {
    eventBus.emit(SystemEvents.AI_INSERT, { prompt: aiPrompt.value })
    ElMessage.info('AI正在分析您的需求...')
    handleClose()
  }
}

function handleClose() {
  selectedType.value = null
  objectConfig.value = { name: '', centralBody: 'earth', longitude: 0, latitude: 0, altitude: 35786000, metadata: {} }
  aiPrompt.value = ''
  uiStore.closeInsertDialog()
}
</script>

<style scoped>
.insert-dialog { max-height: 600px; overflow-y: auto; }
.insert-tabs { padding: 0 10px; }
.section { margin-bottom: 24px; }
.section h4 { margin: 0 0 12px 0; font-size: 14px; font-weight: 500; color: #303133; }
.type-grid { display: flex; flex-wrap: wrap; gap: 16px; }
.type-category { flex: 1; min-width: 200px; background: #f5f7fa; border-radius: 8px; padding: 12px; }
.category-header { font-size: 13px; font-weight: 500; color: #606266; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px solid #e4e7ed; }
.category-items { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.type-item { display: flex; align-items: center; gap: 6px; padding: 8px; border-radius: 4px; cursor: pointer; transition: all 0.2s; font-size: 13px; }
.type-item:hover { background: #ecf5ff; color: #409eff; }
.type-item.active { background: #409eff; color: #fff; }
.config-form { max-width: 500px; }
.unit { margin-left: 8px; color: #909399; font-size: 12px; }
.preset-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.preset-card { cursor: pointer; transition: all 0.2s; }
.preset-card:hover { transform: translateY(-2px); }
.preset-name { font-size: 14px; font-weight: 500; color: #303133; margin-bottom: 4px; }
.preset-count { font-size: 12px; color: #909399; }
.ai-insert { padding: 16px 0; }
.ai-prompt { margin-bottom: 24px; }
.ai-hint { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 12px; background: #fdf6ec; border-radius: 4px; color: #e6a23c; font-size: 13px; }
.ai-examples h4 { margin-bottom: 12px; }
.example-list { display: flex; flex-wrap: wrap; gap: 8px; }
.example-tag { cursor: pointer; padding: 8px 16px; }
.example-tag:hover { background: #409eff; color: #fff; border-color: #409eff; }
.dialog-footer { display: flex; justify-content: flex-end; gap: 12px; }
</style>
