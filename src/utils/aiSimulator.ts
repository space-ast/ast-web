/**
 * AI回复模拟器
 * 解析用户指令并生成智能回复
 */
import { useObjectStore } from '../stores/objectStore'
import { objectRegistry } from '../core/ObjectRegistry'
import { eventBus, SystemEvents } from '../core/EventBus'

export interface AIResponse {
  content: string
  actions?: AIAction[]
  objects?: CreatedObject[]
}

export interface AIAction {
  type: 'create' | 'delete' | 'update' | 'query' | 'info'
  objectType?: string
  objectName?: string
  description: string
}

export interface CreatedObject {
  type: string
  name: string
  position?: { longitude: number; latitude: number; altitude: number }
  metadata?: Record<string, any>
}

// 卫星类型映射
const satelliteTypeMap: Record<string, string> = {
  '遥感卫星': 'remote_sensing_satellite',
  '光学遥感卫星': 'remote_sensing_satellite',
  'SAR卫星': 'remote_sensing_satellite',
  '雷达卫星': 'remote_sensing_satellite',
  '通信卫星': 'communication_satellite',
  '导航卫星': 'navigation_satellite',
  '北斗卫星': 'navigation_satellite',
  'GPS卫星': 'navigation_satellite',
  '气象卫星': 'meteorological_satellite',
  '对地观测卫星': 'earth_observation_satellite',
  '技术试验卫星': 'technology_experiment_satellite',
  '月球探测器': 'lunar_probe',
  '火星探测器': 'mars_probe',
  '深空探测器': 'deep_space_probe',
  '空间站': 'space_station',
  '天宫': 'space_station',
  '地面站': 'ground_station',
  '跟踪站': 'tracking_station',
}

// 星座配置
const constellationPresets: Record<string, { count: number; type: string; name: string; altitude: number }> = {
  '遥感星座': { count: 6, type: 'remote_sensing_satellite', name: '遥感卫星', altitude: 500000 },
  '通信星座': { count: 12, type: 'communication_satellite', name: '通信卫星', altitude: 1200000 },
  '导航星座': { count: 24, type: 'navigation_satellite', name: '导航卫星', altitude: 20180000 },
  '气象星座': { count: 6, type: 'meteorological_satellite', name: '气象卫星', altitude: 850000 },
}

// 快捷指令
export const quickCommands = [
  { label: '创建一颗遥感卫星', command: '创建一颗遥感卫星' },
  { label: '生成卫星星座', command: '生成一个遥感星座' },
  { label: '添加地面站', command: '添加一个地面站' },
]

// 解析用户输入，识别意图
function parseIntent(input: string): { intent: string; entities: Record<string, string> } {
  const text = input.toLowerCase()
  const entities: Record<string, string> = {}

  // 识别创建意图
  if (text.includes('创建') || text.includes('添加') || text.includes('生成')) {
    entities.intent = 'create'

    // 识别星座
    const constellationMatch = text.match(/(遥感|通信|导航|气象)星座/)
    if (constellationMatch) {
      entities.constellation = constellationMatch[1] + '星座'
      entities.intent = 'create_constellation'
    }

    // 识别卫星类型
    for (const [key, value] of Object.entries(satelliteTypeMap)) {
      if (text.includes(key)) {
        entities.objectType = value
        entities.objectTypeName = key
        break
      }
    }

    // 识别数量
    const countMatch = text.match(/(\d+)(颗|个)?/)
    if (countMatch) {
      entities.count = countMatch[1]
    }
  }

  // 识别删除意图
  if (text.includes('删除') || text.includes('移除')) {
    entities.intent = 'delete'
  }

  // 识别查询意图
  if (text.includes('查询') || text.includes('查看') || text.includes('显示')) {
    entities.intent = 'query'
  }

  // 默认
  if (!entities.intent) {
    entities.intent = 'unknown'
  }

  return { intent: entities.intent, entities }
}

// 生成AI回复
export function generateAIResponse(input: string): AIResponse {
  const { intent, entities } = parseIntent(input)
  const objectStore = useObjectStore()

  switch (intent) {
    case 'create': {
      const type = entities.objectType || 'remote_sensing_satellite'
      const typeName = entities.objectTypeName || '遥感卫星'
      const count = parseInt(entities.count || '1')

      const createdObjects: CreatedObject[] = []
      const actions: AIAction[] = []

      for (let i = 0; i < count; i++) {
        const name = `${typeName}-${String(i + 1).padStart(2, '0')}`
        const longitude = 70 + i * 30
        const altitude = type === 'communication_satellite' ? 35786000 : 500000

        createdObjects.push({
          type,
          name,
          position: { longitude, latitude: 30, altitude },
          metadata: type === 'remote_sensing_satellite' ? { resolution: 1, swathWidth: 60 } : undefined,
        })
      }

      // 实际创建对象
      createdObjects.forEach((obj) => {
        try {
          const spaceObj = objectStore.createObject(obj.type, {
            name: obj.name,
            position: obj.position,
            metadata: obj.metadata,
          })
          eventBus.emit(SystemEvents.CESIUM_ENTITY_ADD, spaceObj)
        } catch (e) {
          console.error('创建对象失败:', e)
        }
      })

      return {
        content: count === 1
          ? `已为您创建${typeName}「${createdObjects[0].name}」，位于经度${createdObjects[0].position!.longitude}°、纬度${createdObjects[0].position!.latitude}°、高度${createdObjects[0].position!.altitude / 1000}km的轨道上。`
          : `已为您创建${count}颗${typeName}，组成小型星座。每个卫星分布在不同轨道面上。`,
        actions,
        objects: createdObjects,
      }
    }

    case 'create_constellation': {
      const preset = constellationPresets[entities.constellation] || constellationPresets['遥感星座']
      const createdObjects: CreatedObject[] = []

      for (let i = 0; i < preset.count; i++) {
        const name = `${preset.name}-${String(i + 1).padStart(2, '0')}`
        const planeCount = preset.count <= 6 ? 3 : 6
        const satsPerPlane = Math.ceil(preset.count / planeCount)
        const planeIndex = Math.floor(i / satsPerPlane)
        const satInPlane = i % satsPerPlane
        const longitude = -180 + (360 / planeCount) * planeIndex + (satInPlane * 15)
        const altitude = preset.altitude

        createdObjects.push({
          type: preset.type,
          name,
          position: { longitude, latitude: 0, altitude },
        })
      }

      // 实际创建对象
      createdObjects.forEach((obj) => {
        try {
          const spaceObj = objectStore.createObject(obj.type, {
            name: obj.name,
            position: obj.position,
          })
          eventBus.emit(SystemEvents.CESIUM_ENTITY_ADD, spaceObj)
        } catch (e) {
          console.error('创建对象失败:', e)
        }
      })

      const constellationName = entities.constellation || '遥感星座'
      return {
        content: `已为您生成${constellationName}，共${preset.count}颗${preset.name}。卫星分布在多个轨道面上，可实现全球覆盖。您可以在左侧对象树中查看和管理这些卫星。`,
        objects: createdObjects,
      }
    }

    case 'delete': {
      return {
        content: '请在左侧对象树中选择要删除的对象，然后右键点击删除。您也可以使用属性面板中的删除功能。',
      }
    }

    case 'query': {
      const objectCount = objectStore.objectCount
      const objectTypes = objectStore.objectsByType
      const typeNames = Object.keys(objectTypes).map((type) => {
        const meta = objectRegistry.getTypeMetadata(type)
        return meta ? `${meta.name}(${objectTypes[type].length})` : type
      })

      return {
        content: `当前场景中共有 ${objectCount} 个对象，类型分布：${typeNames.join('、') || '暂无'}`,
      }
    }

    default: {
      const suggestions = [
        '• "创建一颗遥感卫星" - 添加遥感卫星',
        '• "生成通信星座" - 创建通信卫星星座',
        '• "添加地面站" - 添加地面站设施',
        '• "查询当前对象" - 查看场景中的对象',
      ]
      return {
        content: `我理解了您的输入。如果您想创建空间对象，可以尝试以下指令：\n\n${suggestions.join('\n')}\n\n我支持创建各种卫星、探测器、地面站等空间对象，也可以生成完整的星座系统。`,
      }
    }
  }
}

// 打字机效果文本生成
export function* typingEffectGenerator(text: string, speed: number = 30): Generator<string, void, unknown> {
  for (const char of text) {
    yield char
    if (char === '\n') {
      // 换行时稍作停顿
      yield ''
    }
  }
}

// 格式化时间戳
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}
