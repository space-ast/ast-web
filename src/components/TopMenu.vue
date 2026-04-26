<template>
  <header class="top-menu">
    <el-menu :default-active="activeIndex" mode="horizontal" background-color="#001529" text-color="#fff" active-text-color="#409EFF" @select="handleSelect">
      <el-menu-item index="1">开始</el-menu-item>
      <el-sub-menu index="2">
        <template #title>插入</template>
        <el-menu-item index="2-1" @click="handleInsert('ai')">AI生成装备</el-menu-item>
        <el-menu-item index="2-2" @click="handleInsert('satellite')">手动添加卫星</el-menu-item>
        <el-menu-item index="2-3" @click="handleInsert('probe')">添加探测器</el-menu-item>
        <el-menu-item index="2-4" @click="handleInsert('launch_vehicle')">添加运载火箭</el-menu-item>
        <el-menu-item index="2-5" @click="handleInsert('ground_station')">添加地面站</el-menu-item>
      </el-sub-menu>
      <el-sub-menu index="3">
        <template #title>编辑</template>
        <el-menu-item index="3-1">选中对象编辑</el-menu-item>
        <el-menu-item index="3-2">删除对象</el-menu-item>
        <el-menu-item index="3-3">复制对象</el-menu-item>
        <el-menu-item index="3-4">粘贴对象</el-menu-item>
        <el-menu-item index="3-5">批量编辑</el-menu-item>
      </el-sub-menu>
      <el-sub-menu index="4">
        <template #title>视图</template>
        <el-menu-item index="4-1">二三维切换</el-menu-item>
        <el-menu-item index="4-2">视角重置</el-menu-item>
        <el-menu-item index="4-3">显示网格</el-menu-item>
        <el-menu-item index="4-4">显示轨道</el-menu-item>
        <el-menu-item index="4-5">隐藏对象树</el-menu-item>
        <el-menu-item index="4-6">隐藏AI面板</el-menu-item>
      </el-sub-menu>
      <el-sub-menu index="5">
        <template #title>分析</template>
        <el-menu-item index="5-1">AI任务分析</el-menu-item>
        <el-menu-item index="5-2">轨道计算</el-menu-item>
        <el-menu-item index="5-3">覆盖分析</el-menu-item>
        <el-menu-item index="5-4">链路分析</el-menu-item>
        <el-menu-item index="5-5">导出分析报告</el-menu-item>
      </el-sub-menu>
      <el-sub-menu index="6">
        <template #title>设置</template>
        <el-menu-item index="6-1" @click="resetLayout">面板布局重置</el-menu-item>
        <el-menu-item index="6-2">Cesium渲染参数</el-menu-item>
        <el-menu-item index="6-3">AI对话参数</el-menu-item>
        <el-menu-item index="6-4">主题切换</el-menu-item>
      </el-sub-menu>
    </el-menu>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUIStore } from '../stores/uiStore'

const emit = defineEmits(['toggle-left', 'toggle-right', 'open-insert-dialog'])
const uiStore = useUIStore()
const activeIndex = ref('1')

const handleSelect = (key: string) => { activeIndex.value = key }

const handleInsert = (type: string) => {
  uiStore.openInsertDialog()
  emit('open-insert-dialog')
}

const resetLayout = () => {
  uiStore.resetLayout()
  ElMessage.success('布局已重置')
}
</script>

<style scoped>
.top-menu { height: 60px; background-color: #001529; z-index: 1000; position: relative; }
</style>
