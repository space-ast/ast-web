// 状态类型
export type ObjectStatus = '正常' | '异常' | '未启动' | '离线'

// 位置接口
export interface Position {
  longitude: number
  latitude: number
  altitude: number
}

// 轨道参数接口
export interface OrbitParameters {
  semiMajorAxis: number
  eccentricity: number
  inclination: number
  rightAscension: number
  argumentOfPeriapsis: number
  trueAnomaly: number
  period: number
}

// 对象基础接口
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

// 对象类型常量
export const ObjectTypes = {
  REMOTE_SENSING_SATELLITE: 'remote_sensing_satellite',
  COMMUNICATION_SATELLITE: 'communication_satellite',
  NAVIGATION_SATELLITE: 'navigation_satellite',
  METEOROLOGICAL_SATELLITE: 'meteorological_satellite',
  EARTH_OBSERVATION_SATELLITE: 'earth_observation_satellite',
  TECHNOLOGY_EXPERIMENT_SATELLITE: 'technology_experiment_satellite',
  LUNAR_PROBE: 'lunar_probe',
  MARS_PROBE: 'mars_probe',
  DEEP_SPACE_PROBE: 'deep_space_probe',
  LAUNCH_VEHICLE: 'launch_vehicle',
  UPPER_STAGE: 'upper_stage',
  SPACE_SHUTTLE: 'space_shuttle',
  SPACE_STATION: 'space_station',
  SPACE_LAB: 'space_lab',
  GROUND_STATION: 'ground_station',
  TRACKING_STATION: 'tracking_station',
  CELESTIAL_BODY: 'celestial_body',
}

export const AdditionalObjectTypes = {
  ORBIT: 'orbit',
  COVERAGE: 'coverage',
  LINK: 'link',
  REGION: 'region',
  TRAJECTORY: 'trajectory',
  SENSOR: 'sensor',
}

// 属性定义接口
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

// 对象类型元数据接口
export interface ObjectTypeMetadata {
  type: string
  name: string
  icon: string
  category: string
  defaultColor: string
  defaultSize: number
  properties: PropertyDefinition[]
}

// 对象类型注册表
export const ObjectTypeRegistry: ObjectTypeMetadata[] = [
  { type: 'remote_sensing_satellite', name: '遥感卫星', icon: 'satellite', category: 'satellite', defaultColor: '#409EFF', defaultSize: 8, properties: [
    { key: 'resolution', name: '分辨率', propType: 'number', unit: 'm', defaultValue: 1 },
    { key: 'swathWidth', name: '幅宽', propType: 'number', unit: 'km', defaultValue: 60 },
  ]},
  { type: 'communication_satellite', name: '通信卫星', icon: 'satellite', category: 'satellite', defaultColor: '#67C23A', defaultSize: 8, properties: [
    { key: 'frequency', name: '工作频段', propType: 'select', options: [{ label: 'C频段', value: 'C' }, { label: 'Ku频段', value: 'Ku' }, { label: 'Ka频段', value: 'Ka' }], defaultValue: 'Ku' },
  ]},
  { type: 'navigation_satellite', name: '导航卫星', icon: 'satellite', category: 'satellite', defaultColor: '#E6A23C', defaultSize: 8, properties: []},
  { type: 'meteorological_satellite', name: '气象卫星', icon: 'satellite', category: 'satellite', defaultColor: '#909399', defaultSize: 8, properties: []},
  { type: 'earth_observation_satellite', name: '对地观测卫星', icon: 'satellite', category: 'satellite', defaultColor: '#F56C6C', defaultSize: 8, properties: []},
  { type: 'technology_experiment_satellite', name: '技术试验卫星', icon: 'satellite', category: 'satellite', defaultColor: '#9C27B0', defaultSize: 8, properties: []},
  { type: 'lunar_probe', name: '月球探测器', icon: 'probe', category: 'probe', defaultColor: '#2196F3', defaultSize: 10, properties: []},
  { type: 'mars_probe', name: '火星探测器', icon: 'probe', category: 'probe', defaultColor: '#FF5722', defaultSize: 10, properties: []},
  { type: 'deep_space_probe', name: '深空探测器', icon: 'probe', category: 'probe', defaultColor: '#673AB7', defaultSize: 10, properties: []},
  { type: 'launch_vehicle', name: '运载火箭', icon: 'rocket', category: 'launch_vehicle', defaultColor: '#795548', defaultSize: 15, properties: []},
  { type: 'upper_stage', name: '上面级', icon: 'rocket', category: 'launch_vehicle', defaultColor: '#607D8B', defaultSize: 12, properties: []},
  { type: 'space_shuttle', name: '航天飞机', icon: 'shuttle', category: 'launch_vehicle', defaultColor: '#9E9E9E', defaultSize: 18, properties: []},
  { type: 'space_station', name: '空间站', icon: 'station', category: 'space_station', defaultColor: '#00BCD4', defaultSize: 20, properties: []},
  { type: 'space_lab', name: '空间实验室', icon: 'station', category: 'space_station', defaultColor: '#4CAF50', defaultSize: 18, properties: []},
  { type: 'ground_station', name: '地面站', icon: 'antenna', category: 'ground_facility', defaultColor: '#8BC34A', defaultSize: 12, properties: []},
  { type: 'tracking_station', name: '跟踪站', icon: 'tracking', category: 'ground_facility', defaultColor: '#FF9800', defaultSize: 10, properties: []},
  { type: 'celestial_body', name: '中心天体', icon: 'planet', category: 'celestial_body', defaultColor: '#4FC3F7', defaultSize: 100, properties: [
    { key: 'radius', name: '半径', propType: 'number', unit: 'km', defaultValue: 6371 },
    { key: 'mass', name: '质量', propType: 'number', unit: 'kg', defaultValue: 5.97e24 },
  ]},
]

export const AdditionalObjectRegistry: ObjectTypeMetadata[] = [
  { type: 'orbit', name: '轨道', icon: 'orbit', category: 'additional', defaultColor: '#00BCD4', defaultSize: 2, properties: []},
  { type: 'coverage', name: '覆盖区域', icon: 'coverage', category: 'additional', defaultColor: 'rgba(64, 158, 255, 0.3)', defaultSize: 1, properties: []},
  { type: 'link', name: '通信链路', icon: 'link', category: 'additional', defaultColor: '#67C23A', defaultSize: 1, properties: []},
  { type: 'region', name: '区域', icon: 'region', category: 'additional', defaultColor: 'rgba(103, 194, 58, 0.3)', defaultSize: 1, properties: []},
  { type: 'trajectory', name: '轨迹', icon: 'trajectory', category: 'additional', defaultColor: '#E6A23C', defaultSize: 1, properties: []},
  { type: 'sensor', name: '传感器', icon: 'sensor', category: 'additional', defaultColor: '#F56C6C', defaultSize: 5, properties: []},
]
