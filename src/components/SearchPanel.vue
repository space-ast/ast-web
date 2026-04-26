<template>
  <div class="placeholder-panel">
    <div class="panel-header">
      <el-icon><Search /></el-icon>
      <span>全局搜索</span>
    </div>
    <div class="panel-content">
      <el-empty description="全局搜索功能开发中..." :image-size="80" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Search } from '@element-plus/icons-vue'
</script>

<style scoped>
.placeholder-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: #fff;
}

.panel-header {
  padding: 12px 16px;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.panel-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
