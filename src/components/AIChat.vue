<template>
  <!-- 折叠状态下显示的展开按钮 -->
  <div 
    v-if="uiStore.rightPanelCollapsed" 
    class="collapsed-trigger"
    @click="uiStore.toggleRightPanel"
  >
    <el-icon :size="18"><DArrowLeft /></el-icon>
    <span class="trigger-text">AI助手</span>
  </div>
  
  <!-- 展开状态下的面板内容 -->
  <div 
    v-else
    class="ai-chat-panel" 
    :class="{ 'is-dark': isDarkTheme }" 
    :style="{ width: uiStore.rightPanelWidth + 'px' }"
  >
    <!-- 头部 -->
    <div class="panel-header">
      <div class="header-left">
        <el-icon class="header-icon"><MagicStick /></el-icon>
        <span class="header-title">AI 智能助手</span>
      </div>
      <div class="header-actions">
        <el-tooltip content="切换主题" placement="bottom">
          <el-button text circle size="small" @click="toggleTheme">
            <el-icon v-if="isDarkTheme"><Sunny /></el-icon>
            <el-icon v-else><Moon /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="清空对话" placement="bottom">
          <el-button text circle size="small" @click="clearChat">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="折叠面板" placement="bottom">
          <el-button text circle size="small" @click="uiStore.toggleRightPanel">
            <el-icon><Fold /></el-icon>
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
              :class="{ 'is-dark': isDarkTheme }"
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
            <el-icon><Robot /></el-icon>
          </div>

          <div class="message-content-wrapper">
            <!-- 系统消息 -->
            <div v-if="msg.type === 'system'" class="message-system">
              {{ msg.content }}
            </div>

            <!-- 用户/AI消息 -->
            <template v-else>
              <div class="message-bubble">
                <div class="message-text" v-html="renderMarkdown(msg.content)"></div>
                <div v-if="msg.codeBlock" class="message-code-block">
                  <pre><code>{{ msg.codeBlock }}</code></pre>
                </div>
              </div>
              <div class="message-time">{{ msg.time }}</div>
            </template>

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
                effect="plain"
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
          <el-icon><Robot /></el-icon>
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
          :class="{ 'is-dark': isDarkTheme }"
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
          :autosize="{ minRows: 1, maxRows: 4 }"
          placeholder="输入指令，例如：创建一颗遥感卫星"
          resize="none"
          @focus="inputFocused = true"
          @blur="inputFocused = false"
          @keydown.enter.exact.prevent="sendMessage"
          @keydown.enter.shift.exact="handleShiftEnter"
          ref="inputRef"
        />
        <div class="input-actions">
          <span class="hint-text">Enter 发送，Shift+Enter 换行</span>
          <el-button
            type="primary"
            :loading="isLoading"
            :disabled="!inputText.trim()"
            @click="sendMessage"
            circle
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
import { DArrowLeft, Fold } from '@element-plus/icons-vue'
import {
  generateAIResponse,
  formatTime,
  quickCommands,
  type CreatedObject,
} from '../utils/aiSimulator'

// Stores
const objectStore = useObjectStore()
const uiStore = useUIStore()

// Refs
const messagesContainer = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLTextAreaElement | null>(null)

// State
const inputText = ref('')
const inputFocused = ref(false)
const isLoading = ref(false)
const isTyping = ref(false)
const isDarkTheme = ref(false)

// Message types
type MessageType = 'user' | 'ai' | 'system'

interface ChatMessage {
  type: MessageType
  content: string
  time: string
  isNew?: boolean
  codeBlock?: string
  createdObjects?: CreatedObject[]
}

// Messages
const messages = ref<ChatMessage[]>([])

// Toggle theme
function toggleTheme() {
  isDarkTheme.value = !isDarkTheme.value
  document.documentElement.setAttribute('data-theme', isDarkTheme.value ? 'dark' : 'light')
}

// Clear chat
function clearChat() {
  messages.value = []
  inputText.value = ''
}

// Apply quick command
function applyCommand(command: string) {
  inputText.value = command
  nextTick(() => {
    inputRef.value?.focus()
  })
}

// Handle shift+enter
function handleShiftEnter() {
  // Allow default behavior for shift+enter
}

// Send message
async function sendMessage() {
  const text = inputText.value.trim()
  if (!text) return

  // Add user message
  const userMessage: ChatMessage = {
    type: 'user',
    content: text,
    time: formatTime(new Date()),
    isNew: true,
  }
  messages.value.push(userMessage)
  inputText.value = ''

  // Scroll to bottom
  await nextTick()
  scrollToBottom()

  // Show loading
  isLoading.value = true

  // Simulate delay
  await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 500))

  // Generate AI response
  isLoading.value = false
  isTyping.value = true

  const response = generateAIResponse(text)

  // Typing effect
  await typeMessage(response.content, response.objects)
}

// Type message with effect
async function typeMessage(content: string, createdObjects?: CreatedObject[]) {
  const aiMessage: ChatMessage = {
    type: 'ai',
    content: '',
    time: formatTime(new Date()),
    isNew: true,
    createdObjects,
  }
  messages.value.push(aiMessage)

  // Typing effect
  let displayContent = ''
  const chars = content.split('')

  for (let i = 0; i < chars.length; i++) {
    displayContent += chars[i]
    aiMessage.content = displayContent
    if (i % 3 === 0) {
      await nextTick()
      scrollToBottom()
    }
    const delay = chars[i] === '\n' ? 50 : chars[i] === '.' || chars[i] === '！' ? 80 : 20 + Math.random() * 30
    await new Promise((resolve) => setTimeout(resolve, delay))
  }

  aiMessage.isNew = false
  isTyping.value = false

  // Check for code blocks
  const codeMatch = content.match(/```[\s\S]*?```/g)
  if (codeMatch) {
    aiMessage.codeBlock = codeMatch[0].replace(/```/g, '').trim()
  }

  await nextTick()
  scrollToBottom()
}

// Scroll to bottom
function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// Simple markdown renderer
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
  html = html.replace(/^• (.+)$/gm, '<span class="list-item">• $1</span>')

  return html
}

// 拖拽调整宽度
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

defineExpose({
  applyCommand,
  clearChat,
})
</script>

<style scoped>
.collapsed-trigger {
  width: 40px;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: #fff;
  border-left: 1px solid #e4e7ed;
  cursor: pointer;
  transition: all 0.3s ease;
  writing-mode: vertical-rl;
  text-orientation: mixed;
}

.collapsed-trigger:hover {
  background: #f5f7fa;
  color: #409eff;
}

.trigger-text {
  font-size: 13px;
  font-weight: 500;
}

.ai-chat-panel {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --bg-primary: #ffffff;
  --bg-secondary: #f5f7fa;
  --text-primary: #303133;
  --text-secondary: #606266;
  --text-muted: #909399;
  --border-color: #dcdfe6;
  --user-bubble-bg: linear-gradient(135deg, #409eff 0%, #53a8ff 100%);
  --ai-bubble-bg: #f0f2f5;
  --radius-lg: 16px;
  --radius-xl: 20px;

  display: flex;
  flex-direction: column;
  background: var(--bg-primary);
  border-left: 1px solid var(--border-color);
  position: relative;
  min-width: 250px;
  max-width: 500px;
  animation: slideInRight 0.3s ease;
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(20px); }
  to { opacity: 1; transform: translateX(0); }
}

.is-dark {
  --bg-primary: #1a1a2e;
  --bg-secondary: #16213e;
  --text-primary: #e4e7ed;
  --text-secondary: #c0c4cc;
  --border-color: #2d3748;
  --ai-bubble-bg: #16213e;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  font-size: 20px;
  color: var(--primary-color);
}

.header-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
  scroll-behavior: smooth;
}

.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
  color: var(--text-secondary);
}

.welcome-icon {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-color) 0%, #53a8ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
}

.welcome-icon .el-icon {
  font-size: 32px;
  color: white;
}

.welcome-message h3 {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.welcome-message p {
  margin: 0 0 24px;
  font-size: 14px;
  max-width: 280px;
}

.quick-commands { width: 100%; }

.quick-label {
  display: block;
  font-size: 12px;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.command-buttons {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.command-buttons .el-button {
  justify-content: flex-start;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid var(--border-color);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 13px;
}

.command-buttons .el-button:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
}

.message-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
  flex-direction: column;
  animation: messageSlideIn 0.3s ease;
}

@keyframes messageSlideIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.message-content-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  max-width: 85%;
}

.message-ai .message-content-wrapper { align-self: flex-start; }
.message-user .message-content-wrapper { align-self: flex-end; flex-direction: row-reverse; }

.message-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-avatar {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 16px;
}

.user-avatar {
  background: linear-gradient(135deg, var(--primary-color) 0%, #53a8ff 100%);
  color: white;
  font-size: 16px;
}

.message-bubble {
  padding: 10px 14px;
  border-radius: var(--radius-lg);
  word-wrap: break-word;
  line-height: 1.5;
  font-size: 14px;
}

.message-ai .message-bubble {
  background: var(--ai-bubble-bg);
  border: 1px solid var(--border-color);
  border-bottom-left-radius: 4px;
  color: var(--text-primary);
}

.message-user .message-bubble {
  background: var(--user-bubble-bg);
  border-bottom-right-radius: 4px;
  color: white;
}

.message-text { white-space: pre-wrap; }

.message-text :deep(code) {
  background: rgba(0, 0, 0, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 13px;
}

.is-dark .message-text :deep(code) { background: rgba(255, 255, 255, 0.1); }

.message-time {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
}

.message-user .message-time { text-align: right; }

.created-objects {
  margin-top: 8px;
  padding: 10px 12px;
  background: var(--bg-secondary);
  border-radius: 12px;
  border: 1px dashed var(--border-color);
}

.created-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--success-color);
  margin-bottom: 8px;
}

.created-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.typing-indicator {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 4px 0;
}

.typing-bubble {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 12px 16px;
  background: var(--ai-bubble-bg);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
}

.typing-dot {
  width: 8px;
  height: 8px;
  background: var(--text-muted);
  border-radius: 50%;
  animation: typingBounce 1.4s infinite ease-in-out;
}

.typing-dot:nth-child(1) { animation-delay: -0.32s; }
.typing-dot:nth-child(2) { animation-delay: -0.16s; }

@keyframes typingBounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-6px); }
}

.chat-input-area {
  padding: 12px 16px;
  background: var(--bg-primary);
  border-top: 1px solid var(--border-color);
  flex-shrink: 0;
}

.quick-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.quick-tag {
  cursor: pointer;
  border-style: dashed;
}

.quick-tag:hover { transform: scale(1.05); }

.input-wrapper {
  display: flex;
  flex-direction: column;
  background: var(--bg-secondary);
  border: 2px solid transparent;
  border-radius: var(--radius-xl);
  padding: 8px 12px;
}

.input-wrapper.is-focused {
  border-color: var(--primary-color);
  background: var(--bg-primary);
}

.input-wrapper :deep(.el-textarea__inner) {
  background: transparent;
  border: none;
  padding: 4px 0;
  font-size: 14px;
  resize: none;
  color: var(--text-primary);
}

.input-wrapper :deep(.el-textarea__inner::placeholder) { color: var(--text-muted); }
.input-wrapper :deep(.el-textarea__inner:focus) { box-shadow: none; }

.input-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.hint-text { font-size: 11px; color: var(--text-muted); }
.input-actions .el-button { width: 36px; height: 36px; padding: 0; }

.resize-handle {
  position: absolute;
  left: 0;
  top: 0;
  width: 4px;
  height: 100%;
  cursor: col-resize;
  background: transparent;
}

.resize-handle:hover { background: #409eff; }

.message-fade-enter-active, .message-fade-leave-active { transition: all 0.3s ease; }
.message-fade-enter-from, .message-fade-leave-to { opacity: 0; transform: translateY(20px); }
</style>
