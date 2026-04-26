<template>
  <header class="top-menu">
    <div class="brand-section">
      <div class="logo">
        <el-icon :size="20"><Star /></el-icon>
      </div>
      <div class="brand-info">
        <span class="brand-name">AST Space</span>
        <span class="brand-subtitle">航天任务分析平台</span>
      </div>
    </div>

    <nav class="main-nav">
      <el-menu :default-active="activeIndex" mode="horizontal" :ellipsis="false" @select="handleSelect">
        <el-sub-menu index="insert">
          <template #title>
            <el-icon><Plus /></el-icon>
            <span>插入</span>
          </template>
          <el-menu-item index="insert-ai" @click="handleInsert('ai')">
            <el-icon><MagicStick /></el-icon>
            <span>AI生成对象</span>
          </el-menu-item>
          <el-menu-item index="insert-satellite" @click="handleInsert('satellite')">
            <el-icon><Star /></el-icon>
            <span>卫星</span>
          </el-menu-item>
          <el-menu-item index="insert-constellation" @click="handleInsert('constellation')">
            <el-icon><Grid /></el-icon>
            <span>星座</span>
          </el-menu-item>
          <el-menu-item index="insert-ground" @click="handleInsert('ground_station')">
            <el-icon><Location /></el-icon>
            <span>地面站</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="edit">
          <template #title>
            <el-icon><Edit /></el-icon>
            <span>编辑</span>
          </template>
          <el-menu-item index="edit-copy">
            <el-icon><CopyDocument /></el-icon>
            <span>复制</span>
          </el-menu-item>
          <el-menu-item index="edit-paste">
            <el-icon><DocumentCopy /></el-icon>
            <span>粘贴</span>
          </el-menu-item>
          <el-menu-item index="edit-delete">
            <el-icon><Delete /></el-icon>
            <span>删除</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="view">
          <template #title>
            <el-icon><View /></el-icon>
            <span>视图</span>
          </template>
          <el-menu-item index="view-reset" @click="handleViewReset">
            <el-icon><Refresh /></el-icon>
            <span>重置视角</span>
          </el-menu-item>
          <el-divider />
          <el-menu-item index="view-reset-layout" @click="resetLayout">
            <el-icon><RefreshRight /></el-icon>
            <span>重置布局</span>
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="analysis">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>分析</span>
          </template>
          <el-menu-item index="analysis-ai">
            <el-icon><Cpu /></el-icon>
            <span>AI任务分析</span>
          </el-menu-item>
          <el-menu-item index="analysis-export">
            <el-icon><Download /></el-icon>
            <span>导出报告</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </nav>

    <div class="quick-actions">
      <el-tooltip content="搜索" placement="bottom">
        <el-button circle size="small" @click="handleSearch">
          <el-icon><Search /></el-icon>
        </el-button>
      </el-tooltip>
      <el-tooltip content="帮助" placement="bottom">
        <el-button circle size="small" @click="handleHelp">
          <el-icon><QuestionFilled /></el-icon>
        </el-button>
      </el-tooltip>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUIStore } from '../stores/uiStore'
import { Star, Plus, MagicStick, Grid, Location, Edit, CopyDocument, DocumentCopy, Delete, View, Refresh, RefreshRight, DataAnalysis, Cpu, Download, Search, QuestionFilled } from '@element-plus/icons-vue'

const emit = defineEmits(['open-insert-dialog'])
const uiStore = useUIStore()
const activeIndex = ref('')

const handleSelect = (key: string) => { activeIndex.value = key }
const handleInsert = (type: string) => { uiStore.openInsertDialog(); emit('open-insert-dialog') }
const handleViewReset = () => { ElMessage.success('视角已重置') }
const resetLayout = () => { uiStore.resetLayout(); ElMessage.success('布局已重置') }
const handleSearch = () => { uiStore.setLeftPanel('search') }
const handleHelp = () => { uiStore.setRightPanel('help') }
</script>

<style scoped>
.top-menu {
  height: 56px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  padding: 0 16px;
  position: relative;
  z-index: 1000;
}

.brand-section {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-right: 20px;
  border-right: 1px solid #e4e7ed;
  margin-right: 12px;
}

.logo {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.brand-info { display: flex; flex-direction: column; }
.brand-name { font-size: 15px; font-weight: 600; color: #303133; }
.brand-subtitle { font-size: 10px; color: #909399; }

.main-nav { flex: 1; display: flex; align-items: center; }
.main-nav :deep(.el-menu) { background: transparent; border-bottom: none; height: 56px; }
.main-nav :deep(.el-menu-item), .main-nav :deep(.el-sub-menu__title) { color: #606266; border-bottom: none; height: 56px; line-height: 56px; padding: 0 14px; }
.main-nav :deep(.el-menu-item:hover), .main-nav :deep(.el-sub-menu__title:hover) { color: #409eff; background: #f5f7fa; }
.main-nav :deep(.el-sub-menu.is-active > .el-sub-menu__title) { color: #409eff; }
.main-nav :deep(.el-sub-menu__icon-arrow) { display: none !important; }

.quick-actions { display: flex; align-items: center; gap: 6px; padding-left: 12px; border-left: 1px solid #e4e7ed; margin-left: 12px; }
.quick-actions .el-button { background: transparent; border: 1px solid #dcdfe6; color: #606266; }
.quick-actions .el-button:hover { background: #f5f7fa; color: #409eff; border-color: #409eff; }
.quick-actions .el-button .el-icon { font-size: 14px; }
</style>

<style>
.el-menu--popup { background: #fff !important; border: 1px solid #e4e7ed !important; border-radius: 6px !important; padding: 6px 0 !important; min-width: 160px !important; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08) !important; }
.el-menu--popup .el-menu-item { color: #606266 !important; height: 36px !important; line-height: 36px !important; padding: 0 14px !important; display: flex !important; align-items: center !important; gap: 8px !important; }
.el-menu--popup .el-menu-item:hover { background: #f5f7fa !important; color: #409eff !important; }
.el-menu--popup .el-menu-item .el-icon { font-size: 14px !important; color: #909399 !important; }
.el-menu--popup .el-menu-item:hover .el-icon { color: #409eff !important; }
.el-menu--popup .el-divider { margin: 6px 0 !important; }
</style>
