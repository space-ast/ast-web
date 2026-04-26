<template>
  <div class="right-panel" :style="{ width: width + 'px' }">
    <div class="panel-header">
      <h3>AI智能对话</h3>
      <el-button size="small" @click="$emit('toggle')" icon="el-icon-s-fold"></el-button>
    </div>
    <div class="chat-history">
      <div v-for="(msg, index) in chatMessages" :key="index" class="chat-message" :class="msg.type">
        <div class="message-content">{{ msg.content }}</div>
      </div>
    </div>
    <div class="chat-input">
      <el-input
        v-model="chatInput"
        placeholder="输入指令，例如：生成一颗光学遥感卫星"
        @keyup.enter="sendMessage"
      ></el-input>
      <el-button type="primary" @click="sendMessage">发送</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  width: {
    type: Number,
    default: 350
  }
})

const emit = defineEmits(['toggle'])

const chatInput = ref('')
const chatMessages = ref([])

const sendMessage = () => {
  if (!chatInput.value.trim()) return
  
  // 添加用户消息
  chatMessages.value.push({
    type: 'user',
    content: chatInput.value
  })
  
  // 模拟AI回复
  setTimeout(() => {
    chatMessages.value.push({
      type: 'ai',
      content: '收到指令，正在处理...\n这是AI的模拟回复。在实际应用中，这里会调用真实的AI服务。'
    })
  }, 1000)
  
  chatInput.value = ''
}
</script>

<style scoped>
.right-panel {
  background-color: #f5f5f5;
  border-left: 1px solid #e0e0e0;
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

.chat-history {
  flex: 1;
  overflow: auto;
  padding: 10px;
}

.chat-message {
  margin-bottom: 15px;
  max-width: 80%;
}

.chat-message.user {
  align-self: flex-end;
  margin-left: auto;
}

.chat-message.ai {
  align-self: flex-start;
}

.message-content {
  padding: 10px;
  border-radius: 8px;
  word-wrap: break-word;
}

.chat-message.user .message-content {
  background-color: #409eff;
  color: white;
  border-bottom-right-radius: 0;
}

.chat-message.ai .message-content {
  background-color: #fff;
  color: #333;
  border: 1px solid #e0e0e0;
  border-bottom-left-radius: 0;
}

.chat-input {
  padding: 10px;
  border-top: 1px solid #e0e0e0;
  background-color: #fff;
  display: flex;
  gap: 10px;
}

.chat-input .el-input {
  flex: 1;
}
</style>