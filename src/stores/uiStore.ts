import { defineStore } from 'pinia'
import { ref } from 'vue'
import { eventBus, SystemEvents } from '../core/EventBus'

export const useUIStore = defineStore('ui', () => {
  const leftPanelWidth = ref(300)
  const rightPanelWidth = ref(350)
  const leftPanelCollapsed = ref(false)
  const rightPanelCollapsed = ref(false)
  const insertDialogVisible = ref(false)
  const propertyPanelVisible = ref(false)
  const contextMenuVisible = ref(false)
  const contextMenuPosition = ref({ x: 0, y: 0 })
  const contextMenuObjectId = ref<string | null>(null)

  function toggleLeftPanel(): void { leftPanelCollapsed.value = !leftPanelCollapsed.value; leftPanelWidth.value = leftPanelCollapsed.value ? 60 : 300; eventBus.emit(SystemEvents.PANEL_OPEN, 'left') }
  function toggleRightPanel(): void { rightPanelCollapsed.value = !rightPanelCollapsed.value; rightPanelWidth.value = rightPanelCollapsed.value ? 60 : 350; eventBus.emit(SystemEvents.PANEL_OPEN, 'right') }
  function openInsertDialog(): void { insertDialogVisible.value = true; eventBus.emit(SystemEvents.PANEL_OPEN, 'insertDialog') }
  function closeInsertDialog(): void { insertDialogVisible.value = false; eventBus.emit(SystemEvents.PANEL_CLOSE, 'insertDialog') }
  function openPropertyPanel(): void { propertyPanelVisible.value = true; eventBus.emit(SystemEvents.PANEL_OPEN, 'propertyPanel') }
  function closePropertyPanel(): void { propertyPanelVisible.value = false; eventBus.emit(SystemEvents.PANEL_CLOSE, 'propertyPanel') }
  function showContextMenu(x: number, y: number, objectId: string): void { contextMenuPosition.value = { x, y }; contextMenuObjectId.value = objectId; contextMenuVisible.value = true }
  function hideContextMenu(): void { contextMenuVisible.value = false; contextMenuObjectId.value = null }
  function resetLayout(): void { leftPanelCollapsed.value = false; rightPanelCollapsed.value = false; leftPanelWidth.value = 300; rightPanelWidth.value = 350; insertDialogVisible.value = false; propertyPanelVisible.value = false }

  return { leftPanelWidth, rightPanelWidth, leftPanelCollapsed, rightPanelCollapsed, insertDialogVisible, propertyPanelVisible, contextMenuVisible, contextMenuPosition, contextMenuObjectId, toggleLeftPanel, toggleRightPanel, openInsertDialog, closeInsertDialog, openPropertyPanel, closePropertyPanel, showContextMenu, hideContextMenu, resetLayout }
})
