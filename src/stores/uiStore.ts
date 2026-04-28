import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 面板配置
export interface PanelConfig {
  id: string
  name: string
  icon: string
  position: 'left' | 'right'
  collapsed: boolean
}

// 面板默认配置
export const DEFAULT_PANELS: PanelConfig[] = [
  { id: 'objects', name: '对象树', icon: 'FolderOpened', position: 'left', collapsed: false },
  { id: 'layers', name: '图层', icon: 'Files', position: 'left', collapsed: true },
  { id: 'search', name: '搜索', icon: 'Search', position: 'left', collapsed: true },
  { id: 'resources', name: '资源', icon: 'Box', position: 'left', collapsed: true },
  { id: 'ai', name: 'AI助手', icon: 'ChatDotRound', position: 'right', collapsed: false },
  { id: 'properties', name: '属性', icon: 'Setting', position: 'right', collapsed: true },
  { id: 'help', name: '帮助', icon: 'QuestionFilled', position: 'right', collapsed: true },
]

// 面板宽度配置
export const PANEL_CONFIG = {
  ICON_BAR_WIDTH: 48,
  DEFAULT_PANEL_WIDTH: 300,  // 统一默认宽度
  MIN_PANEL_WIDTH: 200,
  MAX_PANEL_WIDTH: 600,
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
  
  // 面板宽度 - 统一默认宽度
  const leftPanelWidth = ref(PANEL_CONFIG.DEFAULT_PANEL_WIDTH)
  const rightPanelWidth = ref(PANEL_CONFIG.DEFAULT_PANEL_WIDTH)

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
        leftPanelCollapsed.value = !leftPanelCollapsed.value
      } else {
        leftActivePanel.value = panelId
        leftPanelCollapsed.value = false
      }
    } else {
      if (rightActivePanel.value === panelId) {
        rightPanelCollapsed.value = !rightPanelCollapsed.value
      } else {
        rightActivePanel.value = panelId
        rightPanelCollapsed.value = false
      }
    }
  }

  // 移动面板到另一侧
  function movePanel(panelId: string, targetPosition: 'left' | 'right') {
    const panel = getPanel(panelId)
    if (!panel || panel.position === targetPosition) return

    panel.position = targetPosition

    if (panelId === leftActivePanel.value) {
      leftActivePanel.value = leftPanels.value[0]?.id || null
      if (!leftActivePanel.value) leftPanelCollapsed.value = true
    }
    if (panelId === rightActivePanel.value) {
      rightActivePanel.value = rightPanels.value[0]?.id || null
      if (!rightActivePanel.value) rightPanelCollapsed.value = true
    }

    if (targetPosition === 'left') {
      leftActivePanel.value = panelId
      leftPanelCollapsed.value = false
    } else {
      rightActivePanel.value = panelId
      rightPanelCollapsed.value = false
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
    panels,
    insertDialogVisible,
    leftActivePanel,
    rightActivePanel,
    leftPanelCollapsed,
    rightPanelCollapsed,
    leftPanelWidth,
    rightPanelWidth,
    leftPanels,
    rightPanels,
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
