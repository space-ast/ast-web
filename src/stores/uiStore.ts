import { defineStore } from 'pinia'
import { ref } from 'vue'
import { eventBus, SystemEvents } from '../core/EventBus'

// 面板配置常量
export const PANEL_CONFIG = {
  LEFT_EXPANDED: 300,
  RIGHT_EXPANDED: 350,
  COLLAPSED: 0,
  MIN_WIDTH: 200,
  MAX_WIDTH: 500
}

export const useUIStore = defineStore('ui', () => {
  // 左侧面板状态
  const leftPanelCollapsed = ref(false)
  const leftPanelWidth = ref(PANEL_CONFIG.LEFT_EXPANDED)
  
  // 右侧面板状态
  const rightPanelCollapsed = ref(false)
  const rightPanelWidth = ref(PANEL_CONFIG.RIGHT_EXPANDED)
  
  // 其他UI状态
  const insertDialogVisible = ref(false)
  const propertyPanelVisible = ref(false)
  const contextMenuVisible = ref(false)
  const contextMenuPosition = ref({ x: 0, y: 0 })
  const contextMenuObjectId = ref<string | null>(null)

  // 切换左侧面板
  function toggleLeftPanel(): void {
    leftPanelCollapsed.value = !leftPanelCollapsed.value
    eventBus.emit(SystemEvents.PANEL_TOGGLE, { panel: 'left', collapsed: leftPanelCollapsed.value })
  }
  
  // 切换右侧面板
  function toggleRightPanel(): void {
    rightPanelCollapsed.value = !rightPanelCollapsed.value
    eventBus.emit(SystemEvents.PANEL_TOGGLE, { panel: 'right', collapsed: rightPanelCollapsed.value })
  }
  
  // 展开左侧面板
  function expandLeftPanel(): void {
    leftPanelCollapsed.value = false
  }
  
  // 展开右侧面板
  function expandRightPanel(): void {
    rightPanelCollapsed.value = false
  }
  
  // 设置左侧面板宽度
  function setLeftPanelWidth(width: number): void {
    leftPanelWidth.value = Math.max(PANEL_CONFIG.MIN_WIDTH, Math.min(PANEL_CONFIG.MAX_WIDTH, width))
  }
  
  // 设置右侧面板宽度
  function setRightPanelWidth(width: number): void {
    rightPanelWidth.value = Math.max(PANEL_CONFIG.MIN_WIDTH, Math.min(PANEL_CONFIG.MAX_WIDTH, width))
  }

  function openInsertDialog(): void { 
    insertDialogVisible.value = true
    eventBus.emit(SystemEvents.PANEL_OPEN, 'insertDialog') 
  }
  
  function closeInsertDialog(): void { 
    insertDialogVisible.value = false
    eventBus.emit(SystemEvents.PANEL_CLOSE, 'insertDialog') 
  }
  
  function openPropertyPanel(): void { 
    propertyPanelVisible.value = true
    eventBus.emit(SystemEvents.PANEL_OPEN, 'propertyPanel') 
  }
  
  function closePropertyPanel(): void { 
    propertyPanelVisible.value = false
    eventBus.emit(SystemEvents.PANEL_CLOSE, 'propertyPanel') 
  }
  
  function showContextMenu(x: number, y: number, objectId: string): void { 
    contextMenuPosition.value = { x, y }
    contextMenuObjectId.value = objectId
    contextMenuVisible.value = true 
  }
  
  function hideContextMenu(): void { 
    contextMenuVisible.value = false
    contextMenuObjectId.value = null 
  }
  
  function resetLayout(): void { 
    leftPanelCollapsed.value = false
    rightPanelCollapsed.value = false
    leftPanelWidth.value = PANEL_CONFIG.LEFT_EXPANDED
    rightPanelWidth.value = PANEL_CONFIG.RIGHT_EXPANDED
    insertDialogVisible.value = false
    propertyPanelVisible.value = false
  }

  return {
    // 状态
    leftPanelCollapsed,
    leftPanelWidth,
    rightPanelCollapsed,
    rightPanelWidth,
    insertDialogVisible,
    propertyPanelVisible,
    contextMenuVisible,
    contextMenuPosition,
    contextMenuObjectId,
    
    // 方法
    toggleLeftPanel,
    toggleRightPanel,
    expandLeftPanel,
    expandRightPanel,
    setLeftPanelWidth,
    setRightPanelWidth,
    openInsertDialog,
    closeInsertDialog,
    openPropertyPanel,
    closePropertyPanel,
    showContextMenu,
    hideContextMenu,
    resetLayout
  }
})
