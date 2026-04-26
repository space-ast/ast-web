<template>
  <div class="right-side-nav">
    <!-- 主导航图标 -->
    <div class="nav-main">
      <div 
        v-for="item in navItems" 
        :key="item.type"
        class="nav-item"
        :class="{ active: uiStore.rightActivePanel === item.type && !uiStore.rightPanelCollapsed }"
        @click="handleNavClick(item.type)"
      >
        <el-tooltip :content="item.label" placement="left" :show-after="500">
          <div class="nav-icon">
            <el-icon :size="20">
              <component :is="item.icon" />
            </el-icon>
          </div>
        </el-tooltip>
      </div>
    </div>
    
    <!-- 底部图标 -->
    <div class="nav-footer">
      <div class="nav-item" @click="handleHelpClick">
        <el-tooltip content="帮助" placement="left" :show-after="500">
          <div class="nav-icon">
            <el-icon :size="20"><QuestionFilled /></el-icon>
          </div>
        </el-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUIStore, type RightPanelType } from '../stores/uiStore'
import { MagicStick, EditPen, QuestionFilled } from '@element-plus/icons-vue'

const uiStore = useUIStore()

const navItems = [
  { type: 'ai' as RightPanelType, icon: MagicStick, label: 'AI助手' },
  { type: 'properties' as RightPanelType, icon: EditPen, label: '属性面板' },
]

function handleNavClick(type: RightPanelType) {
  uiStore.setRightPanel(type)
}

function handleHelpClick() {
  uiStore.setRightPanel('help')
}
</script>

<style scoped>
.right-side-nav {
  width: 48px;
  height: 100%;
  background: #2c3e50;
  display: flex;
  flex-direction: column;
  border-left: 1px solid #1a252f;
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

.nav-item::after {
  content: '';
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: #409eff;
  border-radius: 2px 0 0 2px;
  transition: height 0.2s ease;
}

.nav-item.active::after {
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
