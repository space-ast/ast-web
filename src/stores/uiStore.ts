import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 面板配置
export interface PanelConfig {
  id: string
  name: string
  icon: string
  position: 'left' | 'right'
  width: number
  collapsed: boolean
}

// 面板默认配置
export const DEFAULT_PANELS: PanelConfig[] = [
  { id: 'objects', name: '对象树', icon: 'FolderOpened', position: 'left', width: 280, collapsed: false },
  { id: 'layers', name: '图层', icon: 'Files', position: 'left', width: 280, collapsed: true },
  { id: 'search', name: '搜索', icon: 'Search', position: 'left', width: 280, collapsed: true },
  { id: 'resources', name: '资源', icon: 'Box', position: 'left', width: 280, collapsed: true },
  { id: 'ai', name: 'AI助手', icon: 'ChatDotRound', position: 'right', width: 320, collapsed: false },
  { id: 'properties', name: '属性', icon: 'Setting', position: 'right', width: 300, collapsed: true },
  { id: 'help', name: '帮助', icon: 'QuestionFilled', position: 'right', width: 280, collapsed: true },
]

// 面板宽度配置
export const PANEL_CONFIG = {
  ICON_BAR_WIDTH: 48,
  MIN_PANEL_WIDTH: 200,
  MAX_PANEL_WIDTH: 500,
}

export const useUIStore = defineStore('ui', () => {
  // 面板配置
  const panels = ref<PanelConfig[]>([...DEFAULT_PANELS])
  
  // 插入对话框
  const insertDialogVisible = ref(false)
  
  // 当前激活的面板
  const leftActivePanel = ref<string>('objects')
  const rightActivePanel = ref<string>('ai')
  
  // 左右面板折叠状态
  const leftPanelCollapsed = ref(false)
  const rightPanelCollapsed = ref(false)
  
  // 面板宽度
  const leftPanelWidth = ref(280)
  const rightPanelWidth = ref(320)

  // 计算左侧面板列表
  const leftPanels = computed(() => 
    panels.value.filter(p => p.position === 'left')
  )
  
  // 计算右侧面板列表
  const rightPanels = computed(() => 
    panels.value.filter(p => p.position === 'right')
  )

  // 获取面板配置
  function getPanel(id: string): PanelConfig | undefined {
    return panels.value.find(p => p.id === id)
  }

  // 切换面板激活状态
  function togglePanel(panelId: string) {
    const panel = getPanel(panelId)
    if (!panel) return

    if (panel.position === 'left') {
      if (leftActivePanel.value === panelId) {
        // 再次点击同一面板，切换折叠
        leftPanelCollapsed.value = !leftPanelCollapsed.value
      } else {
        // 切换到新面板
        leftActivePanel.value = panelId
        leftPanelCollapsed.value = false
        leftPanelWidth.value = panel.width
      }
    } else {
      if (rightActivePanel.value === panelId) {
        rightPanelCollapsed.value = !rightPanelCollapsed.value
      } else {
        rightActivePanel.value = panelId
        rightPanelCollapsed.value = false
        rightPanelWidth.value = panel.width
      }
    }
  }

  // 移动面板到另一侧
  function movePanel(panelId: string, targetPosition: 'left' | 'right') {
    const panel = getPanel(panelId)
    if (!panel || panel.position === targetPosition) return

    // 更新面板位置
    panel.position = targetPosition

    // 如果移动的是当前激活的面板，需要更新状态
    if (panelId === leftActivePanel.value) {
      leftActivePanel.value = leftPanels.value[0]?.id || null
      if (!leftActivePanel.value) leftPanelCollapsed.value = true
    }
    if (panelId === rightActivePanel.value) {
      rightActivePanel.value = rightPanels.value[0]?.id || null
      if (!rightActivePanel.value) rightPanelCollapsed.value = true
    }

    // 如果移动到对面，激活它
    if (targetPosition === 'left') {
      leftActivePanel.value = panelId
      leftPanelCollapsed.value = false
      leftPanelWidth.value = panel.width
    } else {
      rightActivePanel.value = panelId
      rightPanelCollapsed.value = false
      rightPanelWidth.value = panel.width
    }
  }

  // 设置面板宽度
  function setPanelWidth(position: 'left' | 'right', width: number) {
    const clampedWidth = Math.max(
      PANEL_CONFIG.MIN_PANEL_WIDTH,
      Math.min(PANEL_CONFIG.MAX_PANEL_WIDTH, width)
    )
    if (position === 'left') {
      leftPanelWidth.value = clampedWidth
    } else {
      rightPanelWidth.value = clampedWidth
    }
  }

  // 折叠面板
  function collapsePanel(position: 'left' | 'right') {
    if (position === 'left') {
      leftPanelCollapsed.value = true
    } else {
      rightPanelCollapsed.value = true
    }
  }

  // 展开面板
  function expandPanel(position: 'left' | 'right') {
    if (position === 'left') {
      leftPanelCollapsed.value = false
    } else {
      rightPanelCollapsed.value = false
    }
  }

  // 插入对话框
  function openInsertDialog() {
    insertDialogVisible.value = true
  }

  function closeInsertDialog() {
    insertDialogVisible.value = false
  }

  return {
    // 状态
    panels,
    insertDialogVisible,
    leftActivePanel,
    rightActivePanel,
    leftPanelCollapsed,
    rightPanelCollapsed,
    leftPanelWidth,
    rightPanelWidth,
    
    // 计算属性
    leftPanels,
    rightPanels,
    
    // 方法
    getPanel,
    togglePanel,
    movePanel,
    setPanelWidth,
    collapsePanel,
    expandPanel,
    openInsertDialog,
    closeInsertDialog,
  }
})
