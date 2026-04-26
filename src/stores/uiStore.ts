import { defineStore } from 'pinia'
import { ref } from 'vue'
import { eventBus, SystemEvents } from '../core/EventBus'

export const PANEL_CONFIG = {
  LEFT_EXPANDED: 320,
  RIGHT_EXPANDED: 380,
  ICON_BAR_WIDTH: 48,
  MIN_WIDTH: 200,
  MAX_WIDTH: 500
}

// 面板类型
export type LeftPanelType = 'objects' | 'layers' | 'resources' | 'search' | null
export type RightPanelType = 'ai' | 'properties' | 'help' | null

export const useUIStore = defineStore('ui', () => {
  // 左侧面板
  const leftPanelCollapsed = ref(false)
  const leftPanelWidth = ref(PANEL_CONFIG.LEFT_EXPANDED)
  const leftActivePanel = ref<LeftPanelType>('objects')
  
  // 右侧面板
  const rightPanelCollapsed = ref(false)
  const rightPanelWidth = ref(PANEL_CONFIG.RIGHT_EXPANDED)
  const rightActivePanel = ref<RightPanelType>('ai')
  
  // 其他UI状态
  const insertDialogVisible = ref(false)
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
  
  // 设置左侧激活面板
  function setLeftPanel(type: LeftPanelType): void {
    if (leftActivePanel.value === type) {
      // 再次点击同一个图标，切换折叠状态
      leftPanelCollapsed.value = !leftPanelCollapsed.value
    } else {
      leftActivePanel.value = type
      leftPanelCollapsed.value = false
    }
  }
  
  // 设置右侧激活面板
  function setRightPanel(type: RightPanelType): void {
    if (rightActivePanel.value === type) {
      rightPanelCollapsed.value = !rightPanelCollapsed.value
    } else {
      rightActivePanel.value = type
      rightPanelCollapsed.value = false
    }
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
    leftActivePanel.value = 'objects'
    rightActivePanel.value = 'ai'
    insertDialogVisible.value = false
  }

  return {
    leftPanelCollapsed,
    leftPanelWidth,
    leftActivePanel,
    rightPanelCollapsed,
    rightPanelWidth,
    rightActivePanel,
    insertDialogVisible,
    contextMenuVisible,
    contextMenuPosition,
    contextMenuObjectId,
    toggleLeftPanel,
    toggleRightPanel,
    setLeftPanel,
    setRightPanel,
    setLeftPanelWidth,
    setRightPanelWidth,
    openInsertDialog,
    closeInsertDialog,
    showContextMenu,
    hideContextMenu,
    resetLayout
  }
})
