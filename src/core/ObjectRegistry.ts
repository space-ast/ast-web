import type { ObjectTypeMetadata, SpaceObjectOptions, Position } from './ObjectBase'
import { ObjectTypeRegistry, AdditionalObjectRegistry, SpaceObject } from './ObjectBase'

class ObjectRegistry {
  private registeredTypes: Map<string, ObjectTypeMetadata> = new Map()
  private factories: Map<string, (options: SpaceObjectOptions) => SpaceObject> = new Map()

  constructor() { this.initializeDefaultTypes() }

  private initializeDefaultTypes(): void {
    ObjectTypeRegistry.forEach(metadata => { this.registerType(metadata) })
    AdditionalObjectRegistry.forEach(metadata => { this.registerType(metadata) })
  }

  registerType(metadata: ObjectTypeMetadata, factory?: (options: SpaceObjectOptions) => SpaceObject): void { 
    this.registeredTypes.set(metadata.type, metadata)
    if (factory) this.factories.set(metadata.type, factory)
  }
  
  unregisterType(type: string): boolean { 
    this.factories.delete(type)
    return this.registeredTypes.delete(type)
  }
  
  getTypeMetadata(type: string): ObjectTypeMetadata | undefined { 
    return this.registeredTypes.get(type)
  }
  
  getAllTypes(): ObjectTypeMetadata[] { 
    return Array.from(this.registeredTypes.values())
  }
  
  getTypesByCategory(category: string): ObjectTypeMetadata[] { 
    return this.getAllTypes().filter(t => t.category === category)
  }

  createObject(type: string, options?: Partial<SpaceObjectOptions>): SpaceObject {
    const metadata = this.registeredTypes.get(type)
    if (!metadata) throw new Error(`对象类型 ${type} 未注册`)
    const factory = this.factories.get(type)
    if (factory) return factory({ type, ...options })
    SpaceObject.incrementInstanceCount(type)
    const defaultPos = metadata.properties.find((p: any) => p.key === 'location')?.defaultValue as Position
    return new SpaceObject({ 
      type, 
      name: options?.name, 
      position: options?.position || defaultPos, 
      status: options?.status, 
      parentId: options?.parentId, 
      metadata: options?.metadata 
    })
  }

  createObjects(configs: Array<{ type: string; options?: Partial<SpaceObjectOptions> }>): SpaceObject[] { 
    return configs.map(config => this.createObject(config.type, config.options))
  }

  cloneObject(obj: SpaceObject, newName?: string): SpaceObject { 
    return new SpaceObject({ 
      type: obj.type, 
      name: newName || `${obj.name}-副本`, 
      position: { ...obj.position }, 
      status: obj.status, 
      parentId: obj.parentId, 
      metadata: { ...obj.metadata }
    })
  }

  validateObject(obj: SpaceObject): { valid: boolean; errors: string[] } {
    const errors: string[] = []
    const metadata = this.registeredTypes.get(obj.type)
    if (!metadata) errors.push(`未知对象类型: ${obj.type}`)
    metadata?.properties.forEach((prop: any) => {
      if (prop.required && obj.metadata[prop.key] === undefined) 
        errors.push(`缺少必填属性: ${prop.name}`)
    })
    return { valid: errors.length === 0, errors }
  }

  getPresetConfigurations(): Array<{ name: string; objects: Array<{ type: string; options?: Partial<SpaceObjectOptions> }> }> {
    return [
      { name: '地球静止轨道通信卫星星座', objects: [
        { type: 'celestial_body', options: { name: '地球', metadata: { radius: 6371, mass: 5.97e24 } } },
        { type: 'communication_satellite', options: { name: '通信卫星-GEO-01', position: { longitude: 80, latitude: 0, altitude: 35786000 } } },
        { type: 'communication_satellite', options: { name: '通信卫星-GEO-02', position: { longitude: 110, latitude: 0, altitude: 35786000 } } },
        { type: 'communication_satellite', options: { name: '通信卫星-GEO-03', position: { longitude: 140, latitude: 0, altitude: 35786000 } } },
      ]},
      { name: '低轨遥感卫星星座', objects: [
        { type: 'celestial_body', options: { name: '地球', metadata: { radius: 6371, mass: 5.97e24 } } },
        { type: 'remote_sensing_satellite', options: { name: '遥感卫星-LEO-01', position: { longitude: 116, latitude: 39, altitude: 500000 } } },
        { type: 'remote_sensing_satellite', options: { name: '遥感卫星-LEO-02', position: { longitude: -74, latitude: 40, altitude: 500000 } } },
        { type: 'ground_station', options: { name: '地面站-北京', position: { longitude: 116.4, latitude: 39.9, altitude: 0 } } },
      ]},
      { name: '火星探测任务', objects: [
        { type: 'celestial_body', options: { name: '火星', metadata: { radius: 3390, mass: 6.39e23 } } },
        { type: 'mars_probe', options: { name: '火星探测器-01', position: { longitude: 0, latitude: 0, altitude: 400000 } } },
      ]},
    ]
  }
}

export const objectRegistry = new ObjectRegistry()
export default objectRegistry
