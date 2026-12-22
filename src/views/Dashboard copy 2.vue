
<template>
  <div class="dashboard">

    <!-- 頁面標題 -->
    <div class="page-header">
      <div>
        <h2>工廠監控儀表板</h2>
        <p>Factory Monitoring Dashboard</p>
      </div>

      <div class="current-time">
        <span class="status-dot"></span>
        SYSTEM ONLINE
        <span class="time-text">{{ currentTime }}</span>
      </div>
    </div>

    <!-- 統計卡片 -->
    <v-row class="summary-grid">
      <v-col
        v-for="(card, index) in summaryCards"
        :key="index"
        cols="12"
        sm="6"
        lg="3"
      >
        <div
          class="summary-card"
          @click="openDetail(card.key)"
        >
          <div class="card-top">
            <span class="card-label">{{ card.title }}</span>
            <span class="card-icon" :style="{ color: card.color }">
              <v-icon :icon="card.icon" size="26" />
            </span>
          </div>

          <div class="card-value">
            {{ card.value }}
            <span class="card-unit">{{ card.unit }}</span>
          </div>

          <div class="card-description">
            {{ card.description }}
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- 今日產量圖表 -->
    <v-row class="mb-5">
      <v-col cols="12">
        <div class="panel">
          <div class="panel-header">
            <div>
              <h3>今日產量統計</h3>
              <p>Production Overview</p>
            </div>

            <div class="panel-tag">TODAY</div>
          </div>

          <div class="chart-container">
            <highcharts :options="productionChartOptions" />
          </div>
        </div>
      </v-col>
    </v-row>

    <!-- 下方圖表與異常列表 -->
    <v-row>

      <!-- 機台狀態 -->
      <v-col cols="12" lg="6">
        <div class="panel h-100">
          <div class="panel-header">
            <div>
              <h3>機台狀態分布</h3>
              <p>Machine Status Distribution</p>
            </div>
          </div>

          <div class="status-content">
            <div class="status-chart-container">
              <highcharts :options="statusChartOptions" />
            </div>

            <div class="status-legend">
              <div
                v-for="item in machineStatus"
                :key="item.name"
                class="legend-item"
              >
                <div class="legend-left">
                  <span
                    class="legend-dot"
                    :style="{ backgroundColor: item.color }"
                  ></span>
                  <span>{{ item.name }}</span>
                </div>

                <span class="legend-value">{{ item.y }} 台</span>
              </div>
            </div>
          </div>
        </div>
      </v-col>

      <!-- 近期異常事件 -->
      <v-col cols="12" lg="6">
        <div class="panel h-100">
          <div class="panel-header">
            <div>
              <h3>近期異常事件</h3>
              <p>Recent Alarm Events</p>
            </div>

            <span class="alarm-count">
              {{ alarmEvents.length }} EVENTS
            </span>
          </div>

          <div class="alarm-list">
            <div
              v-for="(alarm, index) in alarmEvents"
              :key="index"
              class="alarm-item"
            >
              <div class="alarm-main">
                <div class="alarm-info">
                  <span class="machine-id">
                    {{ alarm.machine }}
                  </span>

                  <span class="alarm-message">
                    {{ alarm.message }}
                  </span>

                  <span class="alarm-time">
                    {{ alarm.time }}
                  </span>
                </div>

                <span
                  class="alarm-level"
                  :class="alarm.level.toLowerCase()"
                >
                  {{ alarm.level }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </v-col>

    </v-row>

    <!-- 詳細資料 Dialog -->
    <v-dialog
      v-model="detailDialog"
      max-width="900"
    >
      <v-card color="#415169">
<!-- color="#172438" -->
        <v-card-title class="dialog-title">
          {{ summaryCards.find(card => card.key === selectedDetail)?.title }}
        </v-card-title>

        <v-card-text>
          <v-data-table
            :headers="detailHeaders"
            :items="detailRows"
            :items-per-page="10"
            density="comfortable"
            class="detail-table"
            no-data-text="目前沒有資料"
          >

            <!-- 連線狀態欄位 -->
            <template v-slot:item.connection="{ item }">
              <v-chip
                :color="item.connection === '已連線' ? 'success' : 'error'"
                size="small"
                variant="tonal"
              >
                {{ item.connection }}
              </v-chip>
            </template>

            <!-- 機台運作狀態欄位 -->
            <template v-slot:item.status="{ item }">
              <v-chip
                :color="{
                  RUN: 'success',
                  IDLE: 'warning',
                  ALARM: 'error'
                }[item.status]"
                size="small"
                variant="tonal"
                v-if="item.status !== '-'"
              >
                {{ item.status }}
              </v-chip>

              <span v-else class="text-grey">
                -
              </span>
            </template>

          </v-data-table>
        </v-card-text>

        <v-card-actions>
          <v-spacer></v-spacer>

          <v-btn
            color="cyan"
            variant="text"
            @click="detailDialog = false"
          >
            關閉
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
      currentTime: '',
      timeInterval: null,

      detailDialog: false,  // 控制詳細資料視窗開關
selectedDetail: '',    // 記錄目前點擊哪張卡片

      machineList: [

  // 14 台正常運作
  ...Array.from({ length: 14 }, (_, index) => ({
    id: `MC-${String(index + 1).padStart(3, '0')}`,
    connection: '已連線',
    status: 'RUN'
  })),

  // 4 台閒置
  ...Array.from({ length: 4 }, (_, index) => ({
    id: `MC-${String(index + 15).padStart(3, '0')}`,
    connection: '已連線',
    status: 'IDLE'
  })),

  // 3 台異常
  ...Array.from({ length: 3 }, (_, index) => ({
    id: `MC-${String(index + 19).padStart(3, '0')}`,
    connection: '已連線',
    status: 'ALARM'
  })),

  // 3 台斷線
  ...Array.from({ length: 3 }, (_, index) => ({
    id: `MC-${String(index + 22).padStart(3, '0')}`,
    connection: '已斷線',
    status: '-'
  }))

],

      // 統計卡片資料
      summaryCards: [
        {
          key: 'machines',
          title: '機台總數',
          value: 24,
          unit: '台',
          description: 'Factory Machines',
          icon: 'mdi-cog',
          color: '#22D3EE'
        },
        {
          key: 'connections',
          title: '連線數量',
          value: 21,
          unit: '台',
          description: 'Connected Machines',
          icon: 'mdi-lan-connect',
          color: '#22C55E'
        },
        {
          key: 'production',
          title: '今日產量',
          value: '8,520',
          unit: '件',
          description: 'Today Production',
          icon: 'mdi-chart-bar',
          color: '#3B82F6'
        },
        {
          key: 'alarms',
          title: '目前異常警報',
          value: 3,
          unit: '筆',
          description: 'Active Alarms',
          icon: 'mdi-alert-circle',
          color: '#F59E0B'
        }
      ],

      // 今日各時段產量
      productionData: [
        { time: '08:00', quantity: 520 },
        { time: '09:00', quantity: 780 },
        { time: '10:00', quantity: 950 },
        { time: '11:00', quantity: 860 },
        { time: '12:00', quantity: 320 },
        { time: '13:00', quantity: 720 },
        { time: '14:00', quantity: 1150 },
        { time: '15:00', quantity: 1380 },
        { time: '16:00', quantity: 1840 }
      ],

      // 機台狀態資料
      machineStatus: [
        {
          name: 'RUN',
          y: 14,
          color: '#22C55E'
        },
        {
          name: 'IDLE',
          y: 4,
          color: '#F59E0B'
        },
        {
          name: 'ALARM',
          y: 3,
          color: '#EF4444'
        }
      ],

      // 異常事件資料
      alarmEvents: [
        {
          machine: 'MC-003',
          time: '14:32',
          message: '溫度過高',
          level: 'HIGH'
        },
        {
          machine: 'MC-008',
          time: '14:18',
          message: '通訊中斷',
          level: 'HIGH'
        },
        {
          machine: 'MC-002',
          time: '13:56',
          message: '馬達運作異常',
          level: 'MEDIUM'
        }
      ]
    }
  },

  computed: {
    // 今日產量直條圖設定
  productionChartOptions() {
    return {
      chart: {
        type: 'column',                  // 圖表類型：直條圖
        backgroundColor: 'transparent', // 圖表背景透明
        height: 280                      // 圖表高度：280px
      },

      title: {
        text: ''                         // 圖表標題留空，不顯示標題
      },

      xAxis: {
        categories: this.productionData.map(item => item.time), // X軸顯示的時間，從 productionData 取得
        lineColor: '#263449',            // X軸底線顏色
        tickColor: '#263449',            // X軸刻度線顏色
        labels: {
          style: {
            color: '#94A3B8'             // X軸時間文字顏色
          }
        }
      },

      yAxis: {
        title: {
          text: '產量（件）',             // Y軸標題文字
          style: {
            color: '#94A3B8'             // Y軸標題文字顏色
          }
        },
        gridLineColor: '#263449',        // Y軸背景格線顏色
        labels: {
          style: {
            color: '#94A3B8'             // Y軸數字文字顏色
          }
        }
      },

      legend: {
        enabled: false                   // 隱藏圖表圖例
      },

      tooltip: {
        backgroundColor: '#172438',      // 滑鼠移到直條上時，提示框的背景顏色
        borderColor: '#263449',          // 提示框邊框顏色
        style: {
          color: '#E2E8F0'               // 提示框文字顏色
        },
        pointFormat: '產量：<b>{point.y}</b> 件' // 提示框顯示的內容，{point.y} 會帶入該時段產量
      },

      plotOptions: {
        column: {
          borderRadius: 4,               // 直條的四個角稍微變圓
          borderWidth: 0,                // 直條不顯示邊框
          pointPadding: 0.1,             // 同一組直條之間的間距
          groupPadding: 0.12             // 不同組直條之間的間距
        }
      },

      series: [
        {
          name: '生產數量',               // 這組資料的名稱
          data: this.productionData.map(item => item.quantity), // 每個時段的產量數字
          color: '#22D3EE'               // 直條顏色
        }
      ],

      credits: {
        enabled: false                   // 隱藏 Highcharts 的版權文字
      }
    }
  },

  // 機台狀態圓環圖設定
  statusChartOptions() {
    return {
      chart: {
        type: 'pie',                     // 圖表類型：圓餅圖
        backgroundColor: 'transparent', // 圖表背景透明
        height: 240                      // 圖表高度：240px
      },

      title: {
        text: '21<br><span style="font-size:12px;color:#94A3B8">ONLINE</span>', // 圓環中間顯示的文字
        align: 'center',                 // 文字水平置中
        verticalAlign: 'middle',         // 文字垂直置中
        y: 8,                            // 文字整體往下移動 8px
        useHTML: true,                   // 允許使用 HTML 標籤調整文字樣式
        style: {
          color: '#E2E8F0',              // 中間數字的文字顏色
          fontSize: '24px',              // 中間數字的字體大小
          fontWeight: 'bold'             // 中間數字使用粗體
        }
      },

      tooltip: {
        backgroundColor: '#172438',      // 滑鼠移到圓環區塊時，提示框的背景顏色
        borderColor: '#263449',          // 提示框邊框顏色
        style: {
          color: '#E2E8F0'               // 提示框文字顏色
        },
        pointFormat: '<b>{point.y}</b> 台' // 提示框顯示的機台數量
      },

      legend: {
        enabled: false                   // 隱藏圖表圖例
      },

      plotOptions: {
        pie: {
          innerSize: '72%',              // 圓環中間挖空的大小，72% 代表圓餅直徑的 72%
          borderWidth: 0,                // 每個圓環區塊不顯示邊框
          dataLabels: {
            enabled: false               // 不在圓環旁邊顯示數字與名稱
          }
        }
      },

      series: [
        {
          name: '機台數量',               // 這組資料的名稱
          data: this.machineStatus       // 使用 machineStatus 裡面的機台狀態資料
        }
      ],

      credits: {
        enabled: false                   // 隱藏 Highcharts 的版權文字
      }
    }
  },


  detailHeaders() {  //表格header屬性設定,依據key值顯示個別對應table屬性
  if (
    this.selectedDetail === 'machines' ||
    this.selectedDetail === 'connections'
  ) {
    return [
      { title: '機台編號', key: 'id' },
      { title: '連線狀態', key: 'connection' },
      { title: '運作狀態', key: 'status' }
    ]
  }

  if (this.selectedDetail === 'production') {
    return [
      { title: '生產時段', key: 'time' },
      { title: '生產數量', key: 'quantity' }
    ]
  }

  return [
    { title: '設備編號', key: 'machine' },
    { title: '發生時間', key: 'time' },
    { title: '異常訊息', key: 'message' },
    { title: '異常等級', key: 'level' }
  ]
},

detailRows() {
  if (
    this.selectedDetail === 'machines' ||
    this.selectedDetail === 'connections'
  ) {
    return this.machineList
  }

  if (this.selectedDetail === 'production') {
    return this.productionData
  }

  return this.alarmEvents
}
  },

  mounted() {
    this.updateTime()

    this.timeInterval = setInterval(() => {
      this.updateTime()
    }, 1000)
  },

  beforeUnmount() {
    if (this.timeInterval) {
      clearInterval(this.timeInterval)
    }
  },

  methods: {
    // 更新目前時間
    updateTime() {
      const now = new Date()

      this.currentTime = now.toLocaleString('zh-TW', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      })
    },
    // 開啟詳細資料視窗
  openDetail(key) {
    this.selectedDetail = key
    this.detailDialog = true
    console.log(this.selectedDetail)
  },
  }
}
</script>

<style scoped>
.dashboard {
  width: 100%;
  color: #E2E8F0;
}

/* 頁面標題 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 16px;
}

.page-header h2 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.page-header p {
  color: #94A3B8;
  font-size: 13px;
  margin: 5px 0 0;
}

.current-time {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #22C55E;
  font-size: 12px;
  font-weight: 600;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #22C55E;
  box-shadow: 0 0 8px #22C55E;
}

.time-text {
  color: #94A3B8;
  font-weight: 400;
  margin-left: 8px;
}

/* 統計卡片 */
.summary-grid {
  margin-bottom: 4px;
}

.summary-card {
  height: 100%;
  background: #172438;
  border: 1px solid #263449;
  border-radius: 10px;
  padding: 20px;
  min-width: 0;
  cursor: pointer;
}

.summary-card:hover {
  background-color: #3355aa;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-label {
  color: #94A3B8;
  font-size: 14px;
}

.card-value {
  font-size: 30px;
  font-weight: 700;
  margin-top: 18px;
}

.card-unit {
  font-size: 14px;
  color: #94A3B8;
  margin-left: 5px;
}

.card-description {
  color: #64748B;
  font-size: 12px;
  margin-top: 8px;
}

/* 共用面板 */
.panel {
  background: #172438;
  border: 1px solid #263449;
  border-radius: 10px;
  padding: 20px;
  min-width: 0;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.panel-header h3 {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.panel-header p {
  color: #64748B;
  font-size: 12px;
  margin: 5px 0 0;
}

.panel-tag {
  background: rgba(34, 211, 238, 0.1);
  color: #22D3EE;
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 600;
}

/* 產量圖表 */
.chart-container {
  width: 100%;
  min-width: 0;
}

.chart-container :deep(.highcharts-container) {
  width: 100% !important;
}

/* 狀態圖表 */
.status-content {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 20px;
  min-height: 240px;
}

.status-chart-container {
  width: 55%;
  min-width: 0;
}

.status-chart-container :deep(.highcharts-container) {
  width: 100% !important;
}

.status-legend {
  flex: 1;
}

.legend-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  font-size: 13px;
}

.legend-left {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #CBD5E1;
}

.legend-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.legend-value {
  color: #E2E8F0;
  font-weight: 600;
}

/* 異常事件 */
.alarm-count {
  color: #F59E0B;
  font-size: 11px;
  font-weight: 600;
}

.alarm-item {
  padding: 17px 0;
  border-bottom: 1px solid #263449;
}

.alarm-item:last-child {
  border-bottom: none;
}

.alarm-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.alarm-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.machine-id {
  color: #22D3EE;
  font-size: 12px;
  font-weight: 600;
}

.alarm-message {
  font-size: 14px;
  color: #E2E8F0;
}

.alarm-time {
  color: #64748B;
  font-size: 12px;
}

.alarm-level {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  flex-shrink: 0;
}

.alarm-level.high {
  color: #EF4444;
  background: rgba(239, 68, 68, 0.12);
}

.alarm-level.medium {
  color: #F59E0B;
  background: rgba(245, 158, 11, 0.12);
}

/* Dialog */
.dialog-title {
  color: #E2E8F0;
  text-align: center;
  font-size: 25px;
  font-weight: bold;
  padding: 20px;
}

.detail-table {
  background: transparent;
  color: #E2E8F0;
}

.detail-table :deep(th) {
  color: #94A3B8 !important;
  white-space: nowrap;
}

.detail-table :deep(td) {
  color: #E2E8F0;
  white-space: nowrap;
}

.detail-table :deep(.v-data-table-footer) {
  color: #94A3B8;
}

/* RWD */
@media (max-width: 768px) {
  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .status-content {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .summary-card {
    padding: 14px;
  }

  .card-value {
    font-size: 23px;
  }

  .panel {
    padding: 15px;
  }

  .status-content {
    flex-direction: column;
  }

  .status-chart-container {
    width: 100%;
  }

  .status-legend {
    width: 100%;
  }
}


</style>

