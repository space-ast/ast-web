// Types - Core type definitions
export type ObjectStatus = '正常' | '异常' | '未启动' | '离线'

export interface Position {
  longitude: number
  latitude: number
  altitude: number
}

export interface SpaceObjectBase {
  id: string
  name: string
  type: string
  status: ObjectStatus
  position: Position
  parentId?: string
  children?: string[]
  metadata?: Record<string, any>
  createdAt: number
  updatedAt: number
}

export interface SpaceObjectOptions {
  id?: string
  name?: string
  type: string
  position?: Position
  parentId?: string
  status?: ObjectStatus
  metadata?: Record<string, any>
}

export interface PropertyDefinition {
  key: string
  name: string
  propType: 'string' | 'number' | 'boolean' | 'select' | 'position' | 'orbit'
  defaultValue?: any
  unit?: string
  min?: number
  max?: number
  options?: { label: string; value: any }[]
  required?: boolean
}

export interface ObjectTypeMetadata {
  type: string
  name: string
  icon: string
  category: string
  defaultColor: string
  defaultSize: number
  properties: PropertyDefinition[]
}

export const ObjectTypeRegistry: ObjectTypeMetadata[] = [
  // 卫星类
  { type: 'satellite', name: '卫星', icon: 'satellite', category: 'satellite', defaultColor: '#409EFF', defaultSize: 10, properties: [] },
  { type: 'remote_sensing_satellite', name: '遥感卫星', icon: 'satellite', category: 'satellite', defaultColor: '#409EFF', defaultSize: 8, properties: [] },
  { type: 'communication_satellite', name: '通信卫星', icon: 'satellite', category: 'satellite', defaultColor: '#67C23A', defaultSize: 8, properties: [] },
  { type: 'navigation_satellite', name: '导航卫星', icon: 'satellite', category: 'satellite', defaultColor: '#E6A23C', defaultSize: 8, properties: [] },
  { type: 'meteorological_satellite', name: '气象卫星', icon: 'satellite', category: 'satellite', defaultColor: '#909399', defaultSize: 8, properties: [] },
  { type: 'earth_observation_satellite', name: '对地观测卫星', icon: 'satellite', category: 'satellite', defaultColor: '#F56C6C', defaultSize: 8, properties: [] },
  { type: 'technology_experiment_satellite', name: '技术试验卫星', icon: 'satellite', category: 'satellite', defaultColor: '#9C27B0', defaultSize: 8, properties: [] },
  
  // 探测器类
  { type: 'lunar_probe', name: '月球探测器', icon: 'probe', category: 'probe', defaultColor: '#2196F3', defaultSize: 10, properties: [] },
  { type: 'mars_probe', name: '火星探测器', icon: 'probe', category: 'probe', defaultColor: '#FF5722', defaultSize: 10, properties: [] },
  { type: 'deep_space_probe', name: '深空探测器', icon: 'probe', category: 'probe', defaultColor: '#673AB7', defaultSize: 10, properties: [] },
  
  // 运载工具
  { type: 'rocket', name: '火箭', icon: 'rocket', category: 'launch_vehicle', defaultColor: '#795548', defaultSize: 10, properties: [] },
  { type: 'launch_vehicle', name: '运载火箭', icon: 'rocket', category: 'launch_vehicle', defaultColor: '#795548', defaultSize: 15, properties: [] },
  { type: 'upper_stage', name: '上面级', icon: 'rocket', category: 'launch_vehicle', defaultColor: '#607D8B', defaultSize: 12, properties: [] },
  { type: 'space_shuttle', name: '航天飞机', icon: 'shuttle', category: 'launch_vehicle', defaultColor: '#9E9E9E', defaultSize: 18, properties: [] },
  
  // 空间站类
  { type: 'space_station', name: '空间站', icon: 'station', category: 'space_station', defaultColor: '#00BCD4', defaultSize: 20, properties: [] },
  { type: 'space_lab', name: '空间实验室', icon: 'station', category: 'space_station', defaultColor: '#4CAF50', defaultSize: 18, properties: [] },
  
  // 地面设施
  { type: 'ground_station', name: '地面站', icon: 'antenna', category: 'ground_facility', defaultColor: '#E6A23C', defaultSize: 12, properties: [] },
  { type: 'tracking_station', name: '跟踪站', icon: 'tracking', category: 'ground_facility', defaultColor: '#FF9800', defaultSize: 10, properties: [] },
  
  // 天体
  { type: 'celestial_body', name: '中心天体', icon: 'planet', category: 'celestial_body', defaultColor: '#4FC3F7', defaultSize: 100, properties: [] },
  { type: 'planet', name: '行星', icon: 'planet', category: 'celestial_body', defaultColor: '#4FC3F7', defaultSize: 50, properties: [] },
  { type: 'star', name: '恒星', icon: 'star', category: 'celestial_body', defaultColor: '#FFD700', defaultSize: 80, properties: [] },
  
  // 移动目标
  { type: 'aircraft', name: '飞机', icon: 'aircraft', category: 'mobile', defaultColor: '#F56C6C', defaultSize: 8, properties: [] },
  { type: 'ship', name: '舰船', icon: 'ship', category: 'mobile', defaultColor: '#67C23A', defaultSize: 8, properties: [] },
  { type: 'vehicle', name: '车辆', icon: 'vehicle', category: 'mobile', defaultColor: '#909399', defaultSize: 6, properties: [] },
  { type: 'submarine', name: '潜艇', icon: 'submarine', category: 'mobile', defaultColor: '#607D8B', defaultSize: 6, properties: [] },
  { type: 'missile', name: '导弹', icon: 'missile', category: 'mobile', defaultColor: '#F44336', defaultSize: 6, properties: [] },
  
  // 任务对象
  { type: 'area_target', name: '区域目标', icon: 'area', category: 'mission', defaultColor: '#EB2F96', defaultSize: 14, properties: [] },
  { type: 'constellation', name: '星座', icon: 'constellation', category: 'mission', defaultColor: '#722ED1', defaultSize: 12, properties: [] },
  
  // 分析对象
  { type: 'advanced_approach', name: '高级接近分析', icon: 'analysis', category: 'analysis', defaultColor: '#13C2C2', defaultSize: 10, properties: [] },
  { type: 'chain', name: '链路', icon: 'link', category: 'analysis', defaultColor: '#52C41A', defaultSize: 8, properties: [] },
  { type: 'coverage', name: '覆盖定义', icon: 'coverage', category: 'analysis', defaultColor: '#1890FF', defaultSize: 10, properties: [] },
  
  // 卫星系统
  { type: 'satellite_constellation', name: '卫星集群', icon: 'constellation', category: 'satellite', defaultColor: '#722ED1', defaultSize: 12, properties: [] },
  { type: 'satellite_system', name: '卫星系统', icon: 'system', category: 'satellite', defaultColor: '#13C2C2', defaultSize: 12, properties: [] },
]

export const AdditionalObjectRegistry: ObjectTypeMetadata[] = [
  { type: 'orbit', name: '轨道', icon: 'orbit', category: 'additional', defaultColor: '#00BCD4', defaultSize: 2, properties: [] },
  { type: 'region', name: '区域', icon: 'region', category: 'additional', defaultColor: 'rgba(103, 194, 58, 0.3)', defaultSize: 1, properties: [] },
  { type: 'trajectory', name: '轨迹', icon: 'trajectory', category: 'additional', defaultColor: '#E6A23C', defaultSize: 1, properties: [] },
  { type: 'sensor', name: '传感器', icon: 'sensor', category: 'additional', defaultColor: '#13C2C2', defaultSize: 6, properties: [] },
  { type: 'antenna', name: '天线', icon: 'antenna', category: 'additional', defaultColor: '#FAAD14', defaultSize: 6, properties: [] },
  { type: 'receiver', name: '接收器', icon: 'receiver', category: 'additional', defaultColor: '#722ED1', defaultSize: 5, properties: [] },
  { type: 'transmitter', name: '发射器', icon: 'transmitter', category: 'additional', defaultColor: '#52C41A', defaultSize: 5, properties: [] },
  { type: 'factor', name: '品质因子', icon: 'factor', category: 'additional', defaultColor: '#FA8C16', defaultSize: 5, properties: [] },
]

function generateId(): string {
  return 'obj_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

export class SpaceObject implements SpaceObjectBase {
  id: string
  name: string
  type: string
  status: ObjectStatus
  position: Position
  parentId?: string
  children: string[] = []
  metadata: Record<string, any>
  orbit?: any
  createdAt: number
  updatedAt: number
  entityId?: string

  constructor(options: SpaceObjectOptions) {
    this.id = options.id || generateId()
    this.name = options.name || this.getDefaultName(options.type)
    this.type = options.type
    this.status = options.status || '正常'
    this.position = options.position || this.getDefaultPosition()
    this.parentId = options.parentId
    this.metadata = options.metadata || {}
    this.createdAt = Date.now()
    this.updatedAt = Date.now()
  }

  getTypeMetadata(): ObjectTypeMetadata | undefined {
    return ObjectTypeRegistry.find(m => m.type === this.type) || AdditionalObjectRegistry.find(m => m.type === this.type)
  }

  getDefaultName(type: string): string {
    const metadata = this.getTypeMetadata()
    if (metadata) {
      const count = SpaceObject.getInstanceCount(type)
      return metadata.name + '-' + String(count + 1).padStart(2, '0')
    }
    return '对象'
  }

  getDefaultPosition(): Position {
    const metadata = this.getTypeMetadata()
    if (metadata) {
      const posProp = metadata.properties.find((p: any) => p.key === 'location')
      if (posProp && posProp.defaultValue) return posProp.defaultValue
    }
    switch (this.type) {
      case 'ground_station':
      case 'tracking_station':
        return { longitude: 116.4, latitude: 39.9, altitude: 0 }
      case 'ship':
      case 'vehicle':
      case 'submarine':
      case 'missile':
      case 'area_target':
        return { longitude: 116.4, latitude: 39.9, altitude: 0 }
      case 'aircraft':
        return { longitude: 116.4, latitude: 39.9, altitude: 10000 }
      case 'celestial_body':
      case 'planet':
      case 'star':
        return { longitude: 0, latitude: 0, altitude: 0 }
      default:
        return { longitude: 0, latitude: 0, altitude: 35786000 }
    }
  }

  getDefaultColor(): string {
    const metadata = this.getTypeMetadata()
    return metadata ? metadata.defaultColor : '#409EFF'
  }

  update(updates: Partial<SpaceObjectBase>): void {
    Object.assign(this, updates)
    this.updatedAt = Date.now()
  }

  setOrbit(orbit: any): void {
    this.orbit = orbit
    this.updatedAt = Date.now()
  }

  addChild(childId: string): void {
    if (!this.children.includes(childId)) {
      this.children.push(childId)
      this.updatedAt = Date.now()
    }
  }

  removeChild(childId: string): void {
    const index = this.children.indexOf(childId)
    if (index > -1) {
      this.children.splice(index, 1)
      this.updatedAt = Date.now()
    }
  }

  toJSON(): SpaceObjectBase & { orbit?: any } {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      status: this.status,
      position: this.position,
      parentId: this.parentId,
      children: this.children,
      metadata: this.metadata,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      orbit: this.orbit
    }
  }

  static fromJSON(data: SpaceObjectBase & { orbit?: any }): SpaceObject {
    const obj = new SpaceObject({
      id: data.id,
      name: data.name,
      type: data.type,
      position: data.position,
      parentId: data.parentId,
      status: data.status,
      metadata: data.metadata
    })
    obj.children = data.children || []
    obj.createdAt = data.createdAt
    obj.updatedAt = data.updatedAt
    obj.orbit = data.orbit
    return obj
  }

  private static instanceCounts: Map<string, number> = new Map()

  static getInstanceCount(type: string): number {
    return SpaceObject.instanceCounts.get(type) || 0
  }

  static incrementInstanceCount(type: string): void {
    const current = SpaceObject.getInstanceCount(type)
    SpaceObject.instanceCounts.set(type, current + 1)
  }

  static resetInstanceCounts(): void {
    SpaceObject.instanceCounts.clear()
  }
}
