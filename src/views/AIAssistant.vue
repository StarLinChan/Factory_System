
<template>
  <div class="ai-assistant">
    <!-- 頁面標題 -->
    <div class="page-header">
      <div>
        <div class="page-title">
          <v-icon icon="mdi-robot-outline" color="#22D3EE" size="30" />
          <h2>AI 智慧助理</h2>
        </div>
        <p class="page-description">
          工廠資料查詢助手，可協助查詢設備、產量與異常資訊
        </p>
      </div>

      <div class="connection-status">
        <span class="status-dot"></span>
        AI 助理
      </div>
    </div>

    <!-- 聊天區域 -->
    <v-card class="chat-card" elevation="0">

      <!-- 對話標題 -->
      <div class="chat-header">
        <div class="assistant-info">
          <div class="assistant-avatar">
            <v-icon icon="mdi-robot-outline" size="25" />
          </div>

          <div>
            <div class="assistant-name">Factory AI Assistant</div>
            <div class="assistant-subtitle">
              虛擬工廠智慧查詢系統
            </div>
          </div>
        </div>

        <v-btn
          icon="mdi-refresh"
          variant="text"
          color="#94A3B8"
          size="small"
          title="清除對話"
          @click="clearMessages"
        />
      </div>

      <!-- 訊息內容 -->
      <div class="chat-messages" ref="messagesContainer">

        <!-- 初始歡迎畫面 -->
        <div
          v-if="messages.length === 1"
          class="welcome-section"
        >
          <div class="welcome-icon">
            <v-icon
              icon="mdi-robot-happy-outline"
              size="42"
              color="#22D3EE"
            />
          </div>

          <h3>您好，我是工廠 AI 助理</h3>

          <p>
            您可以詢問我目前工廠的設備狀態、
            生產數據及異常事件。
          </p>

          <div class="suggestion-title">
            您可以試著詢問：
          </div>

          <div class="suggestion-list">
            <v-btn
              v-for="item in suggestions"
              :key="item"
              class="suggestion-btn"
              variant="outlined"
              @click="sendSuggestion(item)"
            >
              <v-icon
                icon="mdi-message-text-outline"
                size="17"
                start
              />
              {{ item }}
            </v-btn>
          </div>
        </div>

        <!-- 對話訊息 -->
        <div
          v-for="message in messages"
          :key="message.id"
          class="message-row"
          :class="message.role"
          v-show="message.id !== 0"
        >
          <!-- AI 頭像 -->
          <div
            v-if="message.role === 'assistant'"
            class="message-avatar"
          >
            <v-icon icon="mdi-robot-outline" size="20" />
          </div>

          <!-- 訊息內容 -->
          <div class="message-content">
            <div class="message-name">
              {{ message.role === 'user' ? 'You' : 'Factory AI' }}
            </div>

            <div class="message-bubble">
              {{ message.content }}
            </div>
          </div>

          <!-- 使用者頭像 -->
          <div
            v-if="message.role === 'user'"
            class="user-avatar"
          >
            <v-icon icon="mdi-account-outline" size="20" />
          </div>
        </div>

        <!-- AI 回覆中 -->
        <div v-if="isLoading" class="message-row assistant">
          <div class="message-avatar">
            <v-icon icon="mdi-robot-outline" size="20" />
          </div>

          <div class="message-content">
            <div class="message-name">Factory AI</div>

            <div class="message-bubble loading-bubble">
              <span class="loading-dot"></span>
              <span class="loading-dot"></span>
              <span class="loading-dot"></span>
              <span class="loading-text">正在分析資料...</span>
            </div>
          </div>
        </div>

      </div>

      <!-- 輸入區域 -->
      <div class="chat-input-area">
        <div class="input-wrapper">
          <v-textarea
            v-model="userInput"
            placeholder="輸入您想詢問的工廠資訊..."
            variant="plain"
            rows="1"
            max-rows="4"
            auto-grow
            hide-details
            no-resize
            class="chat-input"
            @keydown.enter.exact.prevent="sendMessage"
            @keydown.enter.shift="handleShiftEnter"
          />

          <v-btn
            class="send-btn"
            icon="mdi-send"
            color="#22D3EE"
            :disabled="!userInput.trim() || isLoading"
            :loading="isLoading"
            @click="sendMessage"
          />
        </div>

        <div class="input-hint">
          Enter 送出訊息，Shift + Enter 換行
        </div>
      </div>

    </v-card>

    <!-- 錯誤提示 -->
    <v-snackbar
      v-model="showError"
      color="error"
      timeout="4000"
      location="bottom"
    >
      {{ errorMessage }}

      <template #actions>
        <v-btn
          variant="text"
          @click="showError = false"
        >
          關閉
        </v-btn>
      </template>
    </v-snackbar>

  </div>
</template>

<script>
import factoryData from '@/data/factoryData'
export default {
  data() {
    return {
      // API 網址
      //API_URL: '/api/chat',
      API_URL: import.meta.env.DEV
            ? '/api/chat'
            : 'https://factory-system-mu.vercel.app/api/chat',

      // AI Agent 操作紀錄在 localStorage 使用的名稱
      LOG_STORAGE_KEY: 'factoryAgentLogs',

      // 使用者輸入
      userInput: '',

      // AI 是否正在回覆
      isLoading: false,

      // 錯誤提示
      showError: false,
      errorMessage: '',

      // 常用問題
      suggestions: [
        '目前有哪些設備發生異常？',
        '目前工廠共有幾台設備？',
        '今天的總產量是多少？',
        '目前有哪些設備處於閒置狀態？'
      ],

      // 對話紀錄
      messages: [
        {
          id: 0,
          role: 'assistant',
          content: '您好！我是工廠 AI 助理，可以協助您查詢工廠資料。'
        }
      ]
    }
  },

  mounted() {
    this.scrollToBottom()
  },

  methods: {
    // 自動捲動至最新訊息
    scrollToBottom() {
      this.$nextTick(function () {
        const container = this.$refs.messagesContainer

        if (container) {
          container.scrollTop = container.scrollHeight
        }
      })
    },

    // 新增訊息
    addMessage(role, content) {
      this.messages.push({
        id: Date.now() + Math.random(),
        role: role,
        content: content
      })

      this.scrollToBottom()
    },

    // 儲存 AI Agent 操作紀錄
    saveAgentLogs(question, reply, logs) {
      try {
        // 讀取之前保存的紀錄
        const savedLogs = JSON.parse(
          localStorage.getItem(this.LOG_STORAGE_KEY) || '[]'
        )

        // 將這次問答及 Agent 執行過程加入紀錄
        savedLogs.push({
          id: Date.now(),
          createdAt: new Date().toLocaleString('zh-TW', {
            hour12: false
          }),
          question: question,
          reply: reply,
          logs: Array.isArray(logs) ? logs : []
        })

        // 保存到瀏覽器
        localStorage.setItem(
          this.LOG_STORAGE_KEY,
          JSON.stringify(savedLogs)
        )
      } catch (error) {
        console.error('儲存 AI Agent 操作紀錄失敗：', error)
      }
    },

    // 清除對話
    clearMessages() {
      this.messages = [
        {
          id: 0,
          role: 'assistant',
          content: '您好！我是工廠 AI 助理，可以協助您查詢工廠資料。'
        }
      ]

      this.userInput = ''
    },

    // 點擊常用問題
    sendSuggestion(question) {
      this.userInput = question
      this.sendMessage()
    },

    // Shift + Enter 換行
    handleShiftEnter() {
      // 保留 textarea 原生換行行為
    },

    // 發送訊息
    async sendMessage() {
      const question = this.userInput.trim()

      if (!question || this.isLoading) {
        return
      }

      // 顯示使用者訊息
      this.addMessage('user', question)

      // 清空輸入框
      this.userInput = ''

      // 開始載入
      this.isLoading = true

      try {
        // 呼叫 Node.js 後端
        const response = await fetch(this.API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: question,
            factoryData: factoryData
          })
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.error || `伺服器錯誤：${response.status}`)
        }

        // 檢查後端是否有回傳 AI 回答
        if (!data.reply) {
          throw new Error('後端沒有回傳 AI 回答內容')
        }

        // 顯示 AI 回答
        this.addMessage('assistant', data.reply)

        // 儲存這次 AI Agent 的執行紀錄
        this.saveAgentLogs(question, data.reply, data.logs)

      } catch (error) {
        console.error('AI 助理錯誤：', error)

        this.errorMessage = error.message ||
          '目前無法連線至 AI 助理，請確認後端服務是否啟動。'

        this.showError = true

      } finally {
        this.isLoading = false
        this.scrollToBottom()
      }
    }
  }
}
</script>

<style scoped>
.ai-assistant {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
  color: #E2E8F0;
}

/* 頁面標題 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title h2 {
  font-size: 24px;
  font-weight: 600;
  color: #E2E8F0;
}

.page-description {
  margin-top: 6px;
  color: #94A3B8;
  font-size: 14px;
}

.connection-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 13px;
  border: 1px solid #263449;
  border-radius: 20px;
  color: #94A3B8;
  font-size: 13px;
  white-space: nowrap;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22C55E;
}

/* 聊天卡片 */
.chat-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #111C2E;
  border: 1px solid #263449;
  border-radius: 12px;
  color: #E2E8F0;
}

/* 聊天標題 */
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 22px;
  border-bottom: 1px solid #263449;
}

.assistant-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.assistant-avatar,
.message-avatar,
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 50%;
}

.assistant-avatar {
  width: 42px;
  height: 42px;
  background: #123447;
  color: #22D3EE;
}

.assistant-name {
  font-size: 15px;
  font-weight: 600;
  color: #E2E8F0;
}

.assistant-subtitle {
  margin-top: 3px;
  color: #94A3B8;
  font-size: 12px;
}

/* 訊息區域 */
.chat-messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.chat-messages::-webkit-scrollbar {
  width: 6px;
}

.chat-messages::-webkit-scrollbar-thumb {
  background: #334155;
  border-radius: 10px;
}

/* 歡迎畫面 */
.welcome-section {
  margin: auto;
  max-width: 560px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 30px 10px;
}

.welcome-icon {
  width: 76px;
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #123447;
  border-radius: 50%;
  margin-bottom: 20px;
}

.welcome-section h3 {
  font-size: 21px;
  font-weight: 600;
  color: #E2E8F0;
}

.welcome-section p {
  margin-top: 10px;
  color: #94A3B8;
  font-size: 14px;
  line-height: 1.8;
}

.suggestion-title {
  margin-top: 28px;
  margin-bottom: 12px;
  color: #CBD5E1;
  font-size: 13px;
}

.suggestion-list {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}

.suggestion-btn {
  color: #CBD5E1;
  border-color: #334155;
  font-size: 12px;
  letter-spacing: 0;
}

/* 訊息排列 */
.message-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.message-row.user {
  justify-content: flex-end;
}

.message-avatar {
  width: 34px;
  height: 34px;
  background: #123447;
  color: #22D3EE;
}

.user-avatar {
  width: 34px;
  height: 34px;
  background: #263449;
  color: #CBD5E1;
}

.message-content {
  max-width: 75%;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.message-row.user .message-content {
  align-items: flex-end;
}

.message-name {
  font-size: 12px;
  color: #94A3B8;
}

.message-bubble {
  padding: 12px 16px;
  border-radius: 12px;
  background: #172438;
  border: 1px solid #263449;
  color: #E2E8F0;
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.message-row.user .message-bubble {
  background: #16445A;
  border-color: #17627B;
}

/* AI 載入動畫 */
.loading-bubble {
  display: flex;
  align-items: center;
  gap: 5px;
}

.loading-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #22D3EE;
  animation: loading 1.2s infinite ease-in-out;
}

.loading-dot:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dot:nth-child(3) {
  animation-delay: 0.4s;
}

.loading-text {
  margin-left: 7px;
  color: #94A3B8;
  font-size: 12px;
}

@keyframes loading {
  0%, 80%, 100% {
    opacity: 0.3;
    transform: translateY(0);
  }

  40% {
    opacity: 1;
    transform: translateY(-4px);
  }
}

/* 輸入區域 */
.chat-input-area {
  padding: 16px 22px;
  border-top: 1px solid #263449;
}

.input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  padding: 8px 10px 8px 16px;
  background: #172438;
  border: 1px solid #334155;
  border-radius: 10px;
}

.input-wrapper:focus-within {
  border-color: #22D3EE;
}

.chat-input {
  color: #E2E8F0;
  font-size: 14px;
}

.chat-input :deep(textarea) {
  color: #E2E8F0;
  line-height: 1.6;
}

.chat-input :deep(textarea::placeholder) {
  color: #64748B;
  opacity: 1;
}

.send-btn {
  flex-shrink: 0;
  margin-bottom: 2px;
}

.input-hint {
  margin-top: 8px;
  text-align: right;
  color: #64748B;
  font-size: 11px;
}

/* RWD */
@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
  }

  .page-title h2 {
    font-size: 20px;
  }

  .page-description {
    font-size: 12px;
  }

  .chat-header {
    padding: 12px 14px;
  }

  .chat-messages {
    padding: 16px 12px;
  }

  .chat-input-area {
    padding: 12px;
  }

  .message-content {
    max-width: 85%;
  }

  .suggestion-list {
    flex-direction: column;
    width: 100%;
  }

  .suggestion-btn {
    width: 100%;
  }
}
</style>
