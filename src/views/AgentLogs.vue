
<template>
  <div class="agent-logs">

    <!-- 頁面標題 -->
    <div class="page-header">
      <div>
        <div class="page-title">
          <v-icon icon="mdi-clipboard-text-clock-outline" color="#22D3EE" size="30" />
          <h2>AI Agent 執行紀錄</h2>
        </div>

        <p class="page-description">
          查看 AI 助理的分析任務與執行過程
        </p>
      </div>

      <div class="header-actions">
        <v-btn
          variant="outlined"
          color="#94A3B8"
          prepend-icon="mdi-refresh"
          @click="loadLogs"
        >
          重新整理
        </v-btn>

        <v-btn
          variant="outlined"
          color="#EF4444"
          prepend-icon="mdi-delete-outline"
          :disabled="logs.length === 0"
          @click="showClearDialog = true"
        >
          清除紀錄
        </v-btn>
      </div>
    </div>

    <!-- 統計卡片 -->
    <div class="summary-grid">

      <div class="summary-card">
        <div class="summary-icon cyan">
          <v-icon icon="mdi-clipboard-list-outline" size="24" />
        </div>

        <div>
          <div class="summary-label">執行任務總數</div>
          <div class="summary-value">{{ logs.length }}</div>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon green">
          <v-icon icon="mdi-check-circle-outline" size="24" />
        </div>

        <div>
          <div class="summary-label">完成任務</div>
          <div class="summary-value">{{ logs.length }}</div>
        </div>
      </div>

      <div class="summary-card">
        <div class="summary-icon blue">
          <v-icon icon="mdi-cog-outline" size="24" />
        </div>

        <div>
          <div class="summary-label">執行步驟總數</div>
          <div class="summary-value">{{ totalSteps }}</div>
        </div>
      </div>

    </div>

    <!-- 主要內容 -->
    <div class="content-grid">

      <!-- 左側：任務紀錄列表 -->
      <div class="log-list-panel">

        <div class="panel-header">
          <div class="panel-title">
            <v-icon icon="mdi-history" color="#22D3EE" />
            任務紀錄
          </div>

          <span class="record-count">
            {{ filteredLogs.length }} 筆紀錄
          </span>
        </div>

        <!-- 搜尋 -->
        <div class="search-area">
          <v-text-field
            v-model="searchKeyword"
            placeholder="搜尋使用者問題..."
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            hide-details
            clearable
          />
        </div>

        <!-- 紀錄列表 -->
        <div class="log-list">

          <div
            v-for="item in filteredLogs"
            :key="item.id"
            class="log-item"
            :class="{ active: selectedLog && selectedLog.id === item.id }"
            @click="selectLog(item)"
          >

            <div class="log-item-top">
              <div class="log-item-icon">
                <v-icon icon="mdi-robot-outline" size="20" />
              </div>

              <span class="log-status">
                <span class="status-dot"></span>
                已完成
              </span>
            </div>

            <div class="log-question">
              {{ item.question }}
            </div>

            <div class="log-item-bottom">
              <span>
                <v-icon icon="mdi-clock-outline" size="14" />
                {{ item.createdAt }}
              </span>

              <span>
                {{ getStepCount(item) }} 個步驟
              </span>
            </div>

          </div>

          <!-- 沒有紀錄 -->
          <div v-if="filteredLogs.length === 0" class="empty-state">
            <v-icon
              icon="mdi-clipboard-text-off-outline"
              size="42"
              color="#64748B"
            />

            <p>
              {{ logs.length === 0 ? '目前尚無執行紀錄' : '找不到符合的紀錄' }}
            </p>

            <span>
              {{ logs.length === 0 ? '請先前往 AI 智慧助理提出問題' : '請嘗試其他搜尋關鍵字' }}
            </span>
          </div>

        </div>
      </div>

      <!-- 右側：執行紀錄詳細內容 -->
      <div class="log-detail-panel">

        <template v-if="selectedLog">

          <div class="panel-header">
            <div class="panel-title">
              <v-icon icon="mdi-text-box-search-outline" color="#22D3EE" />
              執行詳細資訊
            </div>

            <v-chip
              color="success"
              size="small"
              variant="tonal"
            >
              <v-icon icon="mdi-check-circle" start size="15" />
              已完成
            </v-chip>
          </div>

          <!-- 任務資訊 -->
          <div class="task-info">

            <div class="info-label">使用者問題</div>

            <div class="task-question">
              {{ selectedLog.question }}
            </div>

            <div class="task-time">
              <v-icon icon="mdi-clock-outline" size="16" />
              {{ selectedLog.createdAt }}
            </div>

          </div>

          <!-- 執行流程 -->
          <div class="execution-section">

            <div class="section-title">
              <v-icon icon="mdi-timeline-clock-outline" color="#22D3EE" />
              Agent 執行流程
            </div>

            <div
              v-if="selectedLog.logs && selectedLog.logs.length > 0"
              class="execution-timeline"
            >

              <div
                v-for="(step, index) in selectedLog.logs"
                :key="index"
                class="timeline-item"
              >

                <div class="timeline-marker">
                  <v-icon
                    icon="mdi-check"
                    color="#22C55E"
                    size="15"
                  />
                </div>

                <div class="timeline-content">

                  <div class="timeline-title">
                    {{ getStepTitle(step) }}
                  </div>

                  <div
                    v-if="getStepDetail(step)"
                    class="timeline-detail"
                  >
                    {{ getStepDetail(step) }}
                  </div>

                  <div
                    v-if="getStepTime(step)"
                    class="timeline-time"
                  >
                    {{ getStepTime(step) }}
                  </div>

                </div>

              </div>

            </div>

            <div v-else class="no-step-data">
              尚無詳細執行步驟資料
            </div>

          </div>

          <!-- AI 回覆 -->
          <div class="reply-section">

            <div class="section-title">
              <v-icon icon="mdi-robot-outline" color="#22D3EE" />
              AI 回覆內容
            </div>

            <div class="reply-content">
              {{ selectedLog.reply || '沒有回覆內容' }}
            </div>

          </div>

        </template>

        <!-- 尚未選擇紀錄 -->
        <div v-else class="detail-empty">
          <v-icon
            icon="mdi-file-document-outline"
            size="56"
            color="#475569"
          />

          <h3>尚未選擇執行紀錄</h3>

          <p>
            請從左側列表選擇一筆紀錄，查看 AI Agent 的執行過程。
          </p>
        </div>

      </div>
    </div>

    <!-- 清除紀錄確認視窗 -->
    <v-dialog
      v-model="showClearDialog"
      max-width="400"
    >
      <v-card class="confirm-card">

        <v-card-title>
          清除所有執行紀錄？
        </v-card-title>

        <v-card-text>
          此操作會刪除目前瀏覽器保存的所有 AI Agent 執行紀錄，且無法復原。
        </v-card-text>

        <v-card-actions>
          <v-spacer />

          <v-btn
            variant="text"
            color="#94A3B8"
            @click="showClearDialog = false"
          >
            取消
          </v-btn>

          <v-btn
            color="error"
            variant="flat"
            @click="clearLogs"
          >
            確認清除
          </v-btn>
        </v-card-actions>

      </v-card>
    </v-dialog>

  </div>
</template>

<script>
export default {
  data() {
    return {
      // localStorage 儲存紀錄的名稱
      LOG_STORAGE_KEY: 'factoryAgentLogs',

      // 所有執行紀錄
      logs: [],

      // 目前選擇的紀錄
      selectedLog: null,

      // 搜尋關鍵字
      searchKeyword: '',

      // 清除紀錄確認視窗
      showClearDialog: false
    }
  },

  computed: {
    // 搜尋符合條件的紀錄
    filteredLogs() {
      if (!this.searchKeyword) {
        return this.logs
      }

      const keyword = this.searchKeyword.toLowerCase()

      return this.logs.filter(function (item) {
        return (item.question || '')
          .toLowerCase()
          .includes(keyword)
      })
    },

    // 計算所有紀錄的執行步驟數量
    totalSteps() {
      return this.logs.reduce(function (total, item) {
        return total + (
          Array.isArray(item.logs) ? item.logs.length : 0
        )
      }, 0)
    }
  },

  mounted() {
    // 頁面載入時讀取紀錄
    this.loadLogs()
  },

  methods: {
    // 從 localStorage 讀取紀錄
    loadLogs() {
      try {
        const savedLogs = localStorage.getItem(this.LOG_STORAGE_KEY)

        this.logs = savedLogs ? JSON.parse(savedLogs) : []

        // 預設選取最新一筆紀錄
        if (this.logs.length > 0) {
          this.selectedLog = this.logs[this.logs.length - 1]
        } else {
          this.selectedLog = null
        }

      } catch (error) {
        console.error('讀取 AI Agent 紀錄失敗：', error)

        this.logs = []
        this.selectedLog = null
      }
    },

    // 選取紀錄
    selectLog(item) {
      this.selectedLog = item
    },

    // 取得執行步驟數量
    getStepCount(item) {
      return Array.isArray(item.logs) ? item.logs.length : 0
    },

    // 取得步驟標題
    getStepTitle(step) {
      if (typeof step === 'string') {
        return step
      }

      if (step && typeof step === 'object') {
        return step.step ||
          step.title ||
          step.action ||
          step.message ||
          '執行步驟'
      }

      return '執行步驟'
    },

    // 取得步驟詳細內容
    getStepDetail(step) {
      if (!step || typeof step !== 'object') {
        return ''
      }

      return step.detail ||
        step.description ||
        step.result ||
        ''
    },

    // 取得步驟時間
    getStepTime(step) {
      if (!step || typeof step !== 'object') {
        return ''
      }

      return step.timestamp ||
        step.time ||
        ''
    },

    // 清除所有紀錄
    clearLogs() {
      localStorage.removeItem(this.LOG_STORAGE_KEY)

      this.logs = []
      this.selectedLog = null
      this.showClearDialog = false
    }
  }
}
</script>

<style scoped>
.agent-logs {
  width: 100%;
  min-height: 100%;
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

.header-actions {
  display: flex;
  gap: 10px;
}

/* 統計卡片 */
.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  background: #111C2E;
  border: 1px solid #263449;
  border-radius: 12px;
}

.summary-icon {
  width: 46px;
  height: 46px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
}

.summary-icon.cyan {
  background: #123447;
  color: #22D3EE;
}

.summary-icon.green {
  background: #12382D;
  color: #22C55E;
}

.summary-icon.blue {
  background: #1D3152;
  color: #60A5FA;
}

.summary-label {
  color: #94A3B8;
  font-size: 13px;
}

.summary-value {
  margin-top: 5px;
  color: #E2E8F0;
  font-size: 25px;
  font-weight: 600;
}

/* 主要內容 */
.content-grid {
  flex: 1;
  min-height: 450px;
  display: grid;
  grid-template-columns: minmax(280px, 0.85fr) minmax(0, 1.5fr);
  gap: 16px;
}

.log-list-panel,
.log-detail-panel {
  min-width: 0;
  background: #111C2E;
  border: 1px solid #263449;
  border-radius: 12px;
  overflow: hidden;
}

.log-list-panel {
  display: flex;
  flex-direction: column;
}

.panel-header {
  min-height: 62px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 20px;
  border-bottom: 1px solid #263449;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #E2E8F0;
  font-size: 15px;
  font-weight: 600;
}

.record-count {
  color: #64748B;
  font-size: 12px;
}

.search-area {
  padding: 14px 16px;
  border-bottom: 1px solid #263449;
}

/* 任務列表 */
.log-list {
  flex: 1;
  overflow-y: auto;
  max-height: 620px;
}

.log-item {
  padding: 17px 18px;
  border-bottom: 1px solid #263449;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}

.log-item:hover {
  background: #172438;
}

.log-item.active {
  background: #123447;
  border-left: 3px solid #22D3EE;
}

.log-item-top,
.log-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.log-item-icon {
  color: #22D3EE;
}

.log-status {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #22C55E;
  font-size: 11px;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22C55E;
}

.log-question {
  margin: 13px 0;
  color: #E2E8F0;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.log-item-bottom {
  color: #64748B;
  font-size: 11px;
}

.log-item-bottom span {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 空白狀態 */
.empty-state {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 25px;
  text-align: center;
}

.empty-state p {
  color: #CBD5E1;
  font-size: 14px;
}

.empty-state span {
  color: #64748B;
  font-size: 12px;
}

/* 詳細內容 */
.log-detail-panel {
  display: flex;
  flex-direction: column;
}

.task-info {
  padding: 20px;
  border-bottom: 1px solid #263449;
}

.info-label {
  color: #94A3B8;
  font-size: 12px;
}

.task-question {
  margin-top: 10px;
  color: #E2E8F0;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.7;
}

.task-time {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
  color: #64748B;
  font-size: 12px;
}

/* 執行流程 */
.execution-section {
  padding: 20px;
  border-bottom: 1px solid #263449;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 22px;
  color: #E2E8F0;
  font-size: 14px;
  font-weight: 600;
}

.execution-timeline {
  display: flex;
  flex-direction: column;
}

.timeline-item {
  position: relative;
  display: flex;
  gap: 13px;
  padding-bottom: 25px;
}

.timeline-item:not(:last-child)::before {
  content: '';
  position: absolute;
  top: 28px;
  left: 13px;
  bottom: 0;
  width: 1px;
  background: #334155;
}

.timeline-marker {
  z-index: 1;
  width: 27px;
  height: 27px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #12382D;
  border: 1px solid #166534;
  border-radius: 50%;
}

.timeline-content {
  min-width: 0;
  padding-top: 3px;
}

.timeline-title {
  color: #E2E8F0;
  font-size: 13px;
  font-weight: 500;
}

.timeline-detail {
  margin-top: 6px;
  color: #94A3B8;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.timeline-time {
  margin-top: 6px;
  color: #64748B;
  font-size: 11px;
}

.no-step-data {
  color: #64748B;
  font-size: 13px;
}

/* AI 回覆 */
.reply-section {
  padding: 20px;
}

.reply-content {
  padding: 15px;
  background: #172438;
  border: 1px solid #263449;
  border-radius: 8px;
  color: #CBD5E1;
  font-size: 13px;
  line-height: 1.8;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 尚未選取紀錄 */
.detail-empty {
  flex: 1;
  min-height: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px;
  text-align: center;
}

.detail-empty h3 {
  margin-top: 18px;
  color: #CBD5E1;
  font-size: 16px;
  font-weight: 500;
}

.detail-empty p {
  max-width: 300px;
  margin-top: 9px;
  color: #64748B;
  font-size: 13px;
  line-height: 1.7;
}

/* 確認視窗 */
.confirm-card {
  background: #172438;
  color: #E2E8F0;
}

/* RWD */
@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .log-list {
    max-height: 350px;
  }
}

@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .page-title h2 {
    font-size: 20px;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions .v-btn {
    flex: 1;
    font-size: 12px;
  }

  .summary-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .summary-card {
    padding: 15px;
  }

  .content-grid {
    min-height: 0;
  }

  .log-detail-panel {
    min-height: 400px;
  }
}
</style>
