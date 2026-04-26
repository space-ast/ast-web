<template>
  <div class="left-side-nav">
    <div class="nav-logo">
      <el-icon :size="22"><Star /></el-icon>
    </div>
    
    <div class="nav-main">
      <div 
        v-for="item in navItems" 
        :key="item.type"
        class="nav-item"
        :class="{ active: uiStore.leftActivePanel === item.type && !uiStore.leftPanelCollapsed }"
        @click="handleNavClick(item.type)"
      >
        <el-tooltip :content="item.label" placement="right" :show-after="500">
          <div class="nav-icon">
            <el-icon :size="20">
              <component :is="item.icon" />
            </el-icon>
          </div>
        </el-tooltip>
      </div>
    </div>
    
    <div class="nav-footer">
      <div class="nav-item" @click="handleSettingClick">
        <el-tooltip content="设置" placement="right" :show-after="500">
          <div class="nav-icon">
            <el-icon :size="20"><Setting /></el-icon>
          </div>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUIStore, type LeftPanelType } from '../stores/uiStore'
import { FolderOpened, Grid, Search, Files, Setting, Star } from '@element-plus/icons-vue'

const uiStore = useUIStore()

const navItems = [
  { type: 'objects' as LeftPanelType, icon: FolderOpened, label: '对象树' },
  { type: 'layers' as LeftPanelType, icon: Grid, label: '图层' },
  { type: 'search' as LeftPanelType, icon: Search, label: '搜索' },
  { type: 'resources' as LeftPanelType, icon: Files, label: '资源' },
]

function handleNavClick(type: LeftPanelType) {
  uiStore.setLeftPanel(type)
}

function handleSettingClick() {
  // 打开设置
}
</script>

<style scoped>
.left-side-nav {
  width: 48px;
  height: 100%;
  background: #2c3e50;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #1a252f;
}

.nav-logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
  border-bottom: 1px solid #1a252f;
}

.nav-main {
  flex: 1;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-footer {
  padding: 8px 0;
  border-top: 1px solid #1a252f;
}

.nav-item {
  display: flex;
  justify-content: center;
  padding: 4px 0;
  cursor: pointer;
  position: relative;
}

.nav-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: #409eff;
  border-radius: 0 2px 2px 0;
  transition: height 0.2s ease;
}

.nav-item.active::before {
  height: 24px;
}

.nav-icon {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  transition: all 0.2s ease;
}

.nav-item:hover .nav-icon {
  color: #fff;
  background: rgba(255, 255, 255, 0.1);
}

.nav-item.active .nav-icon {
  color: #fff;
  background: rgba(64, 158, 255, 0.2);
}
</style>
