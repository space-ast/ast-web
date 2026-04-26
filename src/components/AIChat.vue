<template>
  <!-- 折叠状态下显示的展开按钮 -->
  <div 
    v-if="uiStore.rightPanelCollapsed" 
    class="collapsed-trigger"
    @click="uiStore.toggleRightPanel"
  >
    <el-icon :size="16"><DArrowLeft /></el-icon>
    <span class="trigger-text">AI助手</span>
  </div>
  
  <!-- 展开状态下的面板内容 -->
  <div 
    v-else
    class="ai-chat-panel" 
    :style="{ width: uiStore.rightPanelWidth + 'px' }"
  >
    <!-- 头部 -->
    <div class="panel-header">
      <div class="header-title">
        <el-icon class="title-icon"><MagicStick /></el-icon>
        <span>AI 智能助手</span>
      </div>
      <div class="header-actions">
        <el-tooltip content="清空对话" placement="bottom">
          <el-button text circle size="small" @click="clearChat">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="收起面板" placement="bottom">
          <el-button text circle size="small" @click="uiStore.toggleRightPanel">
            <el-icon><DArrowRight /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- 消息区域 -->
    <div class="chat-messages" ref="messagesContainer">
      <!-- 欢迎消息 -->
      <div v-if="messages.length === 0" class="welcome-message">
        <div class="welcome-icon">
          <el-icon><ChatDotRound /></el-icon>
        </div>
        <h3>您好，我是航天助手</h3>
        <p>我可以帮您创建和管理卫星、星座、地面站等空间对象</p>
        <div class="quick-commands">
          <span class="quick-label">快捷指令</span>
          <div class="command-buttons">
            <el-button
              v-for="cmd in quickCommands"
              :key="cmd.command"
              size="small"
              @click="applyCommand(cmd.command)"
            >
              {{ cmd.label }}
            </el-button>
          </div>
        </div>
      </div>

      <!-- 消息列表 -->
      <TransitionGroup name="message-fade" tag="div" class="message-list">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message-item"
          :class="['message-' + msg.type, { 'is-new': msg.isNew }]"
        >
          <!-- AI头像 -->
          <div v-if="msg.type === 'ai'" class="message-avatar ai-avatar">
            <el-icon><MagicStick /></el-icon>
          </div>

          <div class="message-content-wrapper">
            <div class="message-bubble">
              <div class="message-text" v-html="renderMarkdown(msg.content)"></div>
            </div>
            <div class="message-time">{{ msg.time }}</div>

            <!-- 用户头像 -->
            <div v-if="msg.type === 'user'" class="message-avatar user-avatar">
              <el-icon><User /></el-icon>
            </div>
          </div>

          <!-- 创建的对象提示 -->
          <div v-if="msg.createdObjects && msg.createdObjects.length > 0" class="created-objects">
            <div class="created-label">
              <el-icon><FolderOpened /></el-icon>
              <span>已创建 {{ msg.createdObjects.length }} 个对象</span>
            </div>
            <div class="created-tags">
              <el-tag
                v-for="obj in msg.createdObjects"
                :key="obj.name"
                size="small"
                type="success"
              >
                {{ obj.name }}
              </el-tag>
            </div>
          </div>
        </div>
      </TransitionGroup>

      <!-- 正在输入指示器 -->
      <div v-if="isTyping" class="typing-indicator">
        <div class="message-avatar ai-avatar">
          <el-icon><MagicStick /></el-icon>
        </div>
        <div class="typing-bubble">
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
          <span class="typing-dot"></span>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="chat-input-area">
      <!-- 快捷指令标签 -->
      <div v-if="messages.length > 0" class="quick-tags">
        <el-tag
          v-for="cmd in quickCommands"
          :key="cmd.command"
          size="small"
          class="quick-tag"
          @click="applyCommand(cmd.command)"
        >
          {{ cmd.label }}
        </el-tag>
      </div>

      <!-- 输入框 -->
      <div class="input-wrapper" :class="{ 'is-focused': inputFocused }">
        <el-input
          v-model="inputText"
          type="textarea"
          :rows="1"
          :autosize="{ minRows: 1, maxRows: 3 }"
          placeholder="输入指令，例如：创建一颗遥感卫星"
          resize="none"
          @focus="inputFocused = true"
          @blur="inputFocused = false"
          @keydown.enter.exact.prevent="sendMessage"
          ref="inputRef"
        />
        <div class="input-actions">
          <span class="hint-text">Enter 发送</span>
          <el-button
            type="primary"
            :loading="isLoading"
            :disabled="!inputText.trim()"
            @click="sendMessage"
            circle
            size="small"
          >
            <el-icon v-if="!isLoading"><Promotion /></el-icon>
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 左侧拖拽调整宽度的把手 -->
    <div 
      class="resize-handle"
      @mousedown="startResize"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useObjectStore } from '../stores/objectStore'
import { useUIStore } from '../stores/uiStore'
import { DArrowLeft, DArrowRight } from '@element-plus/icons-vue'
import {
  generateAIResponse,
  formatTime,
  quickCommands,
  type CreatedObject,
} from '../utils/aiSimulator'

const objectStore = useObjectStore()
const uiStore = useUIStore()

const messagesContainer = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)

const inputText = ref('')
const inputFocused = ref(false)
const isLoading = ref(false)
const isTyping = ref(false)

type MessageType = 'user' | 'ai' | 'system'

interface ChatMessage {
  type: MessageType
  content: string
  time: string
  isNew?: boolean
  createdObjects?: CreatedObject[]
}

const messages = ref<ChatMessage[]>([])

function clearChat() {
  messages.value = []
  inputText.value = ''
}

function applyCommand(command: string) {
  inputText.value = command
  nextTick(() => {
    inputRef.value?.focus()
  })
}

async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  const userMessage: ChatMessage = {
    type: 'user',
    content: text,
    time: formatTime(new Date()),
    isNew: true,
  }
  messages.value.push(userMessage)
  inputText.value = ''

  await nextTick()
  scrollToBottom()

  isLoading.value = true
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500))
  isLoading.value = false
  isTyping.value = true

  const response = generateAIResponse(text)
  await typeMessage(response.content, response.objects)
}

async function typeMessage(content: string, createdObjects?: CreatedObject[]) {
  const aiMessage: ChatMessage = {
    type: 'ai',
    content: '',
    time: formatTime(new Date()),
    isNew: true,
    createdObjects,
  }
  messages.value.push(aiMessage)

  let displayContent = ''
  const chars = content.split('')

  for (let i = 0; i < chars.length; i++) {
    displayContent += chars[i]
    aiMessage.content = displayContent
    if (i % 3 === 0) {
      await nextTick()
      scrollToBottom()
    }
    const delay = chars[i] === '\n' ? 30 : chars[i] === '.' ? 50 : 15 + Math.random() * 20
    await new Promise((resolve) => setTimeout(resolve, delay))
  }

  aiMessage.isNew = false
  isTyping.value = false

  await nextTick()
  scrollToBottom()
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

function renderMarkdown(text: string): string {
  if (!text) return ''
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>')
  html = html.replace(/`(.*?)`/g, '<code>$1</code>')
  html = html.replace(/\n/g, '<br>')
  return html
}

let isResizing = false

function startResize(e: MouseEvent) {
  isResizing = true
  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', stopResize)
}

function handleResize(e: MouseEvent) {
  if (!isResizing) return
  const newWidth = window.innerWidth - e.clientX
  uiStore.setRightPanelWidth(newWidth)
}

function stopResize() {
  isResizing = false
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', stopResize)
}
</script>

<style scoped>
.collapsed-trigger {
  width: 36px;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: #fafafa;
  border-left: 1px solid #e4e7ed;
  cursor: pointer;
  transition: all 0.2s ease;
  writing-mode: vertical-rl;
  text-orientation: mixed;
}

.collapsed-trigger:hover {
  background: #f0f7ff;
  color: #409eff;
}

.trigger-text {
  font-size: 12px;
  font-weight: 500;
}

.ai-chat-panel {
  display: flex;
  flex-direction: column;
  background: #fafafa;
  border-left: 1px solid #e4e7ed;
  position: relative;
  min-width: 280px;
  max-width: 500px;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 12px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  flex-shrink: 0;
}

.header-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.title-icon {
  color: #409eff;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 14px;
  scroll-behavior: smooth;
  background: #fff;
}

.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 30px 16px;
  color: #909399;
}

.welcome-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.welcome-icon .el-icon {
  font-size: 28px;
  color: white;
}

.welcome-message h3 {
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.welcome-message p {
  margin: 0 0 20px;
  font-size: 13px;
  max-width: 260px;
}

.quick-commands { width: 100%; }

.quick-label {
  display: block;
  font-size: 11px;
  color: #909399;
  margin-bottom: 10px;
}

.command-buttons {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.command-buttons .el-button {
  justify-content: flex-start;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message-item {
  display: flex;
  flex-direction: column;
  animation: messageSlideIn 0.25s ease;
}

@keyframes messageSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-content-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  max-width: 85%;
}

.message-ai .message-content-wrapper { align-self: flex-start; }
.message-user .message-content-wrapper { align-self: flex-end; flex-direction: row-reverse; }

.message-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 14px;
}

.ai-avatar {
  background: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  color: white;
}

.user-avatar {
  background: linear-gradient(135deg, #67c23a 0%, #85ce61 100%);
  color: white;
}

.message-bubble {
  padding: 8px 12px;
  border-radius: 12px;
  word-wrap: break-word;
  line-height: 1.5;
  font-size: 13px;
}

.message-ai .message-bubble {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-bottom-left-radius: 4px;
  color: #303133;
}

.message-user .message-bubble {
  background: #409eff;
  border-bottom-right-radius: 4px;
  color: white;
}

.message-text { white-space: pre-wrap; }

.message-text :deep(code) {
  background: rgba(0, 0, 0, 0.06);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 12px;
}

.message-time {
  font-size: 10px;
  color: #c0c4cc;
  margin-top: 2px;
  padding: 0 4px;
}

.message-user .message-time { text-align: right; }

.created-objects {
  margin-top: 6px;
  padding: 8px 10px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px dashed #e4e7ed;
}

.created-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: #67c23a;
  margin-bottom: 6px;
}

.created-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.typing-indicator {
  display: flex;
  align-items: flex-end;
  gap: 6px;
}

.typing-bubble {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 10px 14px;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
}

.typing-dot {
  width: 6px;
  height: 6px;
  background: #c0c4cc;
  border-radius: 50%;
  animation: typingBounce 1.2s infinite ease-in-out;
}

.typing-dot:nth-child(1) { animation-delay: -0.24s; }
.typing-dot:nth-child(2) { animation-delay: -0.12s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-5px); }
}

.chat-input-area {
  padding: 10px 12px;
  background: #fff;
  border-top: 1px solid #e4e7ed;
  flex-shrink: 0;
}

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
}

.quick-tag {
  cursor: pointer;
  font-size: 11px;
}

.quick-tag:hover { opacity: 0.8; }

.input-wrapper {
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 6px 10px;
}

.input-wrapper.is-focused {
  border-color: #409eff;
  background: #fff;
}

.input-wrapper :deep(.el-textarea__inner) {
  background: transparent;
  border: none;
  padding: 2px 0;
  font-size: 13px;
  resize: none;
  color: #303133;
  line-height: 1.5;
}

.input-wrapper :deep(.el-textarea__inner::placeholder) { color: #c0c4cc; }
.input-wrapper :deep(.el-textarea__inner:focus) { box-shadow: none; }

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 6px;
}

.hint-text { font-size: 10px; color: #c0c4cc; }
.input-actions .el-button { width: 28px; height: 28px; padding: 0; }

.resize-handle {
  position: absolute;
  left: 0;
  top: 0;
  width: 3px;
  height: 100%;
  cursor: col-resize;
  background: transparent;
}

.resize-handle:hover { background: #409eff; }

.message-fade-enter-active, .message-fade-leave-active { transition: all 0.2s ease; }
.message-fade-enter-from, .message-fade-leave-to { opacity: 0; transform: translateY(10px); }
</style>
