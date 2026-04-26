<template>
  <div class="app-container">
    <TopMenu @open-insert-dialog="handleOpenInsertDialog" />
    <div class="main-content">
      <ObjectTree :width="uiStore.leftPanelWidth" @toggle="uiStore.toggleLeftPanel" />
      <CesiumViewer />
      <AIChat :width="uiStore.rightPanelWidth" @toggle="uiStore.toggleRightPanel" />
    </div>
    <InsertObjectDialog />
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import TopMenu from './components/TopMenu.vue'
import ObjectTree from './components/ObjectTree.vue'
import CesiumViewer from './components/CesiumViewer.vue'
import AIChat from './components/AIChat.vue'
import InsertObjectDialog from './components/InsertObjectDialog.vue'
import { useUIStore } from './stores/uiStore'
import { eventBus, SystemEvents } from './core/EventBus'

const uiStore = useUIStore()

function handleOpenInsertDialog() {
  uiStore.openInsertDialog()
}

onMounted(() => {
  eventBus.on(SystemEvents.AI_INSERT, ({ prompt }: { prompt: string }) => {
    console.log('AI插入请求:', prompt)
  })
})
</script>

<style scoped>
.app-container { width: 100vw; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
.main-content { flex: 1; display: flex; overflow: hidden; height: calc(100vh - 60px); }
</style>
