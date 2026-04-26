<template>
  <div class="left-panel" :style="{ width: width + 'px' }">
    <div class="panel-header">
      <h3>场景对象树</h3>
      <el-button size="small" @click="$emit('toggle')" icon="el-icon-s-fold"></el-button>
    </div>
    <div class="search-box">
      <el-input placeholder="搜索装备" v-model="searchQuery" prefix-icon="el-icon-search"></el-input>
    </div>
    <div class="object-tree">
      <el-tree
        :data="objectTreeData"
        node-key="id"
        :default-expand-all="true"
        @node-click="handleNodeClick"
      >
        <template #default="{ node, data }">
          <span class="tree-node">
            <span>{{ node.label }}</span>
            <span v-if="data.status" class="status-badge" :class="data.status">{{ data.status }}</span>
          </span>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  width: {
    type: Number,
    default: 300
  }
})

const emit = defineEmits(['toggle', 'node-click'])

const searchQuery = ref('')

// 对象树数据
const objectTreeData = ref([
  {
    id: 1,
    label: '当前任务场景',
    children: [
      {
        id: 2,
        label: '卫星集群',
        children: [
          {
            id: 3,
            label: '遥感卫星-01',
            status: '正常',
            children: [
              { id: 4, label: '轨道参数' },
              { id: 5, label: '载荷' },
              { id: 6, label: '通信模块' }
            ]
          },
          {
            id: 7,
            label: '通信卫星-01',
            status: '正常',
            children: [
              { id: 8, label: '轨道参数' },
              { id: 9, label: '载荷' },
              { id: 10, label: '通信模块' }
            ]
          }
        ]
      },
      {
        id: 11,
        label: '探测器',
        children: [
          {
            id: 12,
            label: '火星探测器-01',
            status: '正常',
            children: [
              { id: 13, label: '轨道参数' },
              { id: 14, label: '载荷' },
              { id: 15, label: '通信模块' }
            ]
          }
        ]
      },
      {
        id: 16,
        label: '运载工具',
        children: [
          {
            id: 17,
            label: '长征五号',
            status: '未启动',
            children: [
              { id: 18, label: '轨道参数' },
              { id: 19, label: '载荷' },
              { id: 20, label: '通信模块' }
            ]
          }
        ]
      },
      {
        id: 21,
        label: '地面设施',
        children: [
          {
            id: 22,
            label: '地面站-01',
            status: '正常',
            children: [
              { id: 23, label: '位置参数' },
              { id: 24, label: '设备' },
              { id: 25, label: '通信模块' }
            ]
          }
        ]
      }
    ]
  }
])

const handleNodeClick = (data) => {
  console.log('点击节点:', data)
  emit('node-click', data)
}
</script>

<style scoped>
.left-panel {
  background-color: #f5f5f5;
  border-right: 1px solid #e0e0e0;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
}

.panel-header {
  padding: 10px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
}

.panel-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.search-box {
  padding: 10px;
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
}

.object-tree {
  flex: 1;
  overflow: auto;
  padding: 10px;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.status-badge {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
}

.status-badge.正常 {
  background-color: #f0f9eb;
  color: #67c23a;
  border: 1px solid #e1f3d8;
}

.status-badge.异常 {
  background-color: #fef0f0;
  color: #f56c6c;
  border: 1px solid #fbc4c4;
}

.status-badge.未启动 {
  background-color: #ecf5ff;
  color: #409eff;
  border: 1px solid #d9ecff;
}
</style>