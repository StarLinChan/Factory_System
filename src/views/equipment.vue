
<template>
  <div class="equipment">

    <!-- 頁面標題 -->
    <div class="page-header">
      <div>
        <h2>設備與生產管理</h2>
        <p>Equipment & Production Management</p>
      </div>

      <div class="page-tag">
        <span class="status-dot"></span>
        MANAGEMENT SYSTEM
      </div>
    </div>

    <!-- Tab 分頁 -->
    <div class="panel">

      <v-tabs
        v-model="activeTab"
        color="cyan"
        class="equipment-tabs"
      >
        <v-tab value="machine">
          <v-icon icon="mdi-cog" class="mr-2" />
          機台管控
        </v-tab>

        <v-tab value="production">
          <v-icon icon="mdi-chart-bar" class="mr-2" />
          今日產量
        </v-tab>

        <v-tab value="alarm">
          <v-icon icon="mdi-alert-circle" class="mr-2" />
          異常警報
        </v-tab>
      </v-tabs>

      <v-divider color="#263449"></v-divider>

      <v-window v-model="activeTab">

        <!-- ================================= -->
        <!-- 1. 機台管控 -->
        <!-- ================================= -->
        <v-window-item value="machine">

          <div class="tab-content">

            <div class="section-header">
              <div>
                <h3>機台管理</h3>
                <p>Machine Management</p>
              </div>

              <v-btn
                color="cyan"
                prepend-icon="mdi-plus"
                @click="openAddDialog('machine')"
              >
                新增機台
              </v-btn>
            </div>

            <!-- 機台統計 -->
            <v-row class="mb-3">

              <v-col cols="12" sm="4">
                <div class="mini-card">
                  <div class="mini-label">機台總數</div>
                  <div class="mini-value">
                    {{ machineList.length }}
                    <span>台</span>
                  </div>
                </div>
              </v-col>

              <v-col cols="12" sm="4">
                <div class="mini-card">
                  <div class="mini-label">已連線</div>
                  <div class="mini-value success-text">
                    {{ connectedCount }}
                    <span>台</span>
                  </div>
                </div>
              </v-col>

              <v-col cols="12" sm="4">
                <div class="mini-card">
                  <div class="mini-label">已斷線</div>
                  <div class="mini-value error-text">
                    {{ offlineCount }}
                    <span>台</span>
                  </div>
                </div>
              </v-col>

            </v-row>

            <!-- 機台資料表 -->
            <v-data-table
              :headers="machineHeaders"
              :items="machineList"
              :items-per-page="10"
              density="comfortable"
              class="equipment-table"
              no-data-text="目前沒有機台資料"
            >

              <!-- 連線狀態 -->
              <template v-slot:item.connection="{ item }">
                <v-chip
                  :color="item.connection === '已連線' ? 'success' : 'error'"
                  size="small"
                  variant="tonal"
                >
                  {{ item.connection }}
                </v-chip>
              </template>

              <!-- 機台運作狀態 -->
              <template v-slot:item.status="{ item }">
                <v-chip
                  v-if="item.status !== '-'"
                  :color="getMachineStatusColor(item.status)"
                  size="small"
                  variant="tonal"
                >
                  {{ item.status }}
                </v-chip>

                <span v-else class="text-grey">
                  -
                </span>
              </template>

              <!-- 操作按鈕 -->
              <template v-slot:item.actions="{ item }">
                <div class="table-actions">

                  <v-btn
                    icon="mdi-pencil"
                    size="small"
                    variant="text"
                    color="cyan"
                    @click="openEditDialog('machine', item)"
                  />

                  <v-btn
                    icon="mdi-delete"
                    size="small"
                    variant="text"
                    color="error"
                    @click="deleteItem('machine', item)"
                  />

                </div>
              </template>

            </v-data-table>

          </div>

        </v-window-item>


        <!-- ================================= -->
        <!-- 2. 今日產量 -->
        <!-- ================================= -->
        <v-window-item value="production">

          <div class="tab-content">

            <div class="section-header">
              <div>
                <h3>今日產量管理</h3>
                <p>Production Management</p>
              </div>

              <v-btn
                color="cyan"
                prepend-icon="mdi-plus"
                @click="openAddDialog('production')"
              >
                新增產量
              </v-btn>
            </div>

            <!-- 產量統計 -->
            <v-row class="mb-3">

              <v-col cols="12" sm="6">
                <div class="mini-card">
                  <div class="mini-label">今日總產量</div>
                  <div class="mini-value primary-text">
                    {{ totalProduction.toLocaleString('en-US') }}
                    <span>件</span>
                  </div>
                </div>
              </v-col>

              <v-col cols="12" sm="6">
                <div class="mini-card">
                  <div class="mini-label">生產時段</div>
                  <div class="mini-value">
                    {{ productionData.length }}
                    <span>個時段</span>
                  </div>
                </div>
              </v-col>

            </v-row>

            <!-- 產量資料表 -->
            <v-data-table
              :headers="productionHeaders"
              :items="productionData"
              :items-per-page="10"
              density="comfortable"
              class="equipment-table"
              no-data-text="目前沒有產量資料"
            >

              <template v-slot:item.quantity="{ item }">
                <span class="production-number">
                  {{ Number(item.quantity).toLocaleString('en-US') }}
                  件
                </span>
              </template>

              <template v-slot:item.actions="{ item }">
                <div class="table-actions">

                  <v-btn
                    icon="mdi-pencil"
                    size="small"
                    variant="text"
                    color="cyan"
                    @click="openEditDialog('production', item)"
                  />

                  <v-btn
                    icon="mdi-delete"
                    size="small"
                    variant="text"
                    color="error"
                    @click="deleteItem('production', item)"
                  />

                </div>
              </template>

            </v-data-table>

          </div>

        </v-window-item>


        <!-- ================================= -->
        <!-- 3. 異常警報 -->
        <!-- ================================= -->
        <v-window-item value="alarm">

          <div class="tab-content">

            <div class="section-header">
              <div>
                <h3>異常警報管理</h3>
                <p>Alarm Management</p>
              </div>

              <v-btn
                color="cyan"
                prepend-icon="mdi-plus"
                @click="openAddDialog('alarm')"
              >
                新增警報
              </v-btn>
            </div>

            <!-- 警報統計 -->
            <v-row class="mb-3">

              <v-col cols="12" sm="6">
                <div class="mini-card">
                  <div class="mini-label">警報總數</div>
                  <div class="mini-value warning-text">
                    {{ alarmEvents.length }}
                    <span>筆</span>
                  </div>
                </div>
              </v-col>

              <v-col cols="12" sm="6">
                <div class="mini-card">
                  <div class="mini-label">高級別警報</div>
                  <div class="mini-value error-text">
                    {{ highAlarmCount }}
                    <span>筆</span>
                  </div>
                </div>
              </v-col>

            </v-row>

            <!-- 警報資料表 -->
            <v-data-table
              :headers="alarmHeaders"
              :items="alarmEvents"
              :items-per-page="10"
              density="comfortable"
              class="equipment-table"
              no-data-text="目前沒有異常警報"
            >

              <!-- 異常等級 -->
              <template v-slot:item.level="{ item }">
                <v-chip
                  :color="getAlarmLevelColor(item.level)"
                  size="small"
                  variant="tonal"
                >
                  {{ item.level }}
                </v-chip>
              </template>

              <!-- 操作按鈕 -->
              <template v-slot:item.actions="{ item }">
                <div class="table-actions">

                  <v-btn
                    icon="mdi-pencil"
                    size="small"
                    variant="text"
                    color="cyan"
                    @click="openEditDialog('alarm', item)"
                  />

                  <v-btn
                    icon="mdi-delete"
                    size="small"
                    variant="text"
                    color="error"
                    @click="deleteItem('alarm', item)"
                  />

                </div>
              </template>

            </v-data-table>

          </div>

        </v-window-item>

      </v-window>

    </div>


    <!-- ================================= -->
    <!-- 新增 / 編輯 Dialog -->
    <!-- ================================= -->
    <v-dialog
      v-model="formDialog"
      max-width="550"
    >

      <v-card color="#172438">

        <v-card-title class="dialog-title">
          {{ dialogTitle }}
        </v-card-title>

        <v-divider color="#263449"></v-divider>

        <v-card-text class="dialog-content">

          <!-- 機台表單 -->
          <div v-if="formType === 'machine'">

            <v-text-field
              v-model="formData.id"
              label="機台編號"
              variant="outlined"
              color="cyan"
              placeholder="例如：MC-025"
            />

            <v-select
              v-model="formData.connection"
              :items="connectionOptions"
              label="連線狀態"
              variant="outlined"
              color="cyan"
            />

            <v-select
              v-model="formData.status"
              :items="machineStatusOptions"
              label="運作狀態"
              variant="outlined"
              color="cyan"
              :disabled="formData.connection === '已斷線'"
            />

            <div class="form-hint">
              機台斷線時，運作狀態會自動設定為「-」。
            </div>

          </div>


          <!-- 產量表單 -->
          <div v-if="formType === 'production'">

            <v-text-field
              v-model="formData.time"
              label="生產時段"
              type="time"
              variant="outlined"
              color="cyan"
            />

            <v-text-field
              v-model.number="formData.quantity"
              label="生產數量"
              type="number"
              min="0"
              variant="outlined"
              color="cyan"
              suffix="件"
            />

          </div>


          <!-- 警報表單 -->
          <div v-if="formType === 'alarm'">

            <v-select
              v-model="formData.machine"
              :items="machineOptions"
              label="設備編號"
              variant="outlined"
              color="cyan"
              no-data-text="目前沒有機台"
            />

            <v-text-field
              v-model="formData.time"
              label="發生時間"
              type="time"
              variant="outlined"
              color="cyan"
            />

            <v-text-field
              v-model="formData.message"
              label="異常訊息"
              variant="outlined"
              color="cyan"
              placeholder="例如：溫度過高"
            />

            <v-select
              v-model="formData.level"
              :items="alarmLevelOptions"
              label="異常等級"
              variant="outlined"
              color="cyan"
            />

          </div>

        </v-card-text>

        <v-divider color="#263449"></v-divider>

        <v-card-actions class="dialog-actions">

          <v-spacer></v-spacer>

          <v-btn
            variant="text"
            color="grey"
            @click="formDialog = false"
          >
            取消
          </v-btn>

          <v-btn
            color="cyan"
            variant="flat"
            @click="saveData"
          >
            儲存
          </v-btn>

        </v-card-actions>

      </v-card>

    </v-dialog>

  </div>
</template>


<script>
import factoryData from '@/data/factoryData'

export default {
  data() {
    return {

      // 目前選擇的 Tab
      activeTab: 'machine',

      // 共用工廠資料
      machineList: factoryData.machineList,
      productionData: factoryData.productionData,
      alarmEvents: factoryData.alarmEvents,

      // 機台表格欄位
      machineHeaders: [
        { title: '機台編號', key: 'id' },
        { title: '連線狀態', key: 'connection' },
        { title: '運作狀態', key: 'status' },
        { title: '操作', key: 'actions', sortable: false }
      ],

      // 產量表格欄位
      productionHeaders: [
        { title: '生產時段', key: 'time' },
        { title: '生產數量', key: 'quantity' },
        { title: '操作', key: 'actions', sortable: false }
      ],

      // 警報表格欄位
      alarmHeaders: [
        { title: '設備編號', key: 'machine' },
        { title: '發生時間', key: 'time' },
        { title: '異常訊息', key: 'message' },
        { title: '異常等級', key: 'level' },
        { title: '操作', key: 'actions', sortable: false }
      ],

      // 下拉選單選項
      connectionOptions: [
        '已連線',
        '已斷線'
      ],

      machineStatusOptions: [
        'RUN',
        'IDLE',
        'ALARM'
      ],

      alarmLevelOptions: [
        'HIGH',
        'MEDIUM'
      ],

      // Dialog 控制
      formDialog: false,
      formType: '',
      editIndex: -1,

      // 表單資料
      formData: {}

    }
  },

  computed: {

    // 已連線機台數量
    connectedCount() {
      return this.machineList.filter(function(item) {
        return item.connection === '已連線'
      }).length
    },

    // 已斷線機台數量
    offlineCount() {
      return this.machineList.filter(function(item) {
        return item.connection === '已斷線'
      }).length
    },

    // 今日總產量
    totalProduction() {
      return this.productionData.reduce(function(total, item) {
        return total + Number(item.quantity || 0)
      }, 0)
    },

    // 高級別警報數量
    highAlarmCount() {
      return this.alarmEvents.filter(function(item) {
        return item.level === 'HIGH'
      }).length
    },

    // 警報表單的機台選項
    machineOptions() {
      return this.machineList.map(function(item) {
        return item.id
      })
    },

    // Dialog 標題
    dialogTitle() {
      var action = this.editIndex === -1 ? '新增' : '編輯'

      if (this.formType === 'machine') {
        return action + '機台'
      }

      if (this.formType === 'production') {
        return action + '產量資料'
      }

      if (this.formType === 'alarm') {
        return action + '異常警報'
      }

      return ''
    }

  },

  methods: {

    // =================================
    // 機台狀態顏色
    // =================================
    getMachineStatusColor(status) {

      if (status === 'RUN') {
        return 'success'
      }

      if (status === 'IDLE') {
        return 'warning'
      }

      if (status === 'ALARM') {
        return 'error'
      }

      return 'grey'
    },


    // =================================
    // 警報等級顏色
    // =================================
    getAlarmLevelColor(level) {

      if (level === 'HIGH') {
        return 'error'
      }

      if (level === 'MEDIUM') {
        return 'warning'
      }

      return 'grey'
    },


    // =================================
    // 取得下一個機台編號
    // =================================
    getNextMachineId() {

      var maxNumber = 0

      for (var i = 0; i < this.machineList.length; i++) {

        var number = parseInt(
          this.machineList[i].id.replace('MC-', ''),
          10
        )

        if (!isNaN(number) && number > maxNumber) {
          maxNumber = number
        }

      }

      return 'MC-' + String(maxNumber + 1).padStart(3, '0')
    },


    // =================================
    // 開啟新增 Dialog
    // =================================
    openAddDialog(type) {

      this.formType = type
      this.editIndex = -1

      if (type === 'machine') {

        this.formData = {
          id: this.getNextMachineId(),
          connection: '已連線',
          status: 'RUN'
        }

      }

      if (type === 'production') {

        this.formData = {
          time: '17:00',
          quantity: 0
        }

      }

      if (type === 'alarm') {

        this.formData = {
          machine: this.machineList.length > 0
            ? this.machineList[0].id
            : '',
          time: new Date().toLocaleTimeString('zh-TW', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }),
          message: '',
          level: 'MEDIUM'
        }

      }

      this.formDialog = true

    },


    // =================================
    // 開啟編輯 Dialog
    // =================================
    openEditDialog(type, item) {

      this.formType = type

      var targetList = this.getTargetList(type)

      this.editIndex = targetList.indexOf(item)

      // 複製原始資料，避免編輯時直接修改表格
      this.formData = Object.assign({}, item)

      this.formDialog = true

    },


    // =================================
    // 取得對應資料陣列
    // =================================
    getTargetList(type) {

      if (type === 'machine') {
        return this.machineList
      }

      if (type === 'production') {
        return this.productionData
      }

      if (type === 'alarm') {
        return this.alarmEvents
      }

      return []

    },


    // =================================
    // 儲存資料
    // =================================
    saveData() {

      var targetList = this.getTargetList(this.formType)

      // 基本欄位檢查
      if (this.formType === 'machine') {

        if (!this.formData.id || !this.formData.connection) {
          alert('請填寫完整的機台資料')
          return
        }

        // 避免新增重複機台編號
        for (var i = 0; i < this.machineList.length; i++) {

          if (
            this.machineList[i].id === this.formData.id &&
            i !== this.editIndex
          ) {
            alert('此機台編號已經存在')
            return
          }

        }

        // 斷線時，運作狀態設定為 -
        if (this.formData.connection === '已斷線') {
          this.formData.status = '-'
        } else if (this.formData.status === '-') {
          this.formData.status = 'RUN'
        }

      }


      if (this.formType === 'production') {

        if (
          !this.formData.time ||
          this.formData.quantity === '' ||
          this.formData.quantity === null ||
          this.formData.quantity === undefined ||
          Number(this.formData.quantity) < 0 ||
          isNaN(Number(this.formData.quantity))
        ) {
          alert('請填寫正確的生產時段與數量')
          return
        }

        this.formData.quantity = Number(this.formData.quantity)

      }


      if (this.formType === 'alarm') {

        if (
          !this.formData.machine ||
          !this.formData.time ||
          !this.formData.message ||
          !this.formData.level
        ) {
          alert('請填寫完整的異常警報資料')
          return
        }

      }


      // 新增或編輯
      if (this.editIndex === -1) {

        targetList.push(Object.assign({}, this.formData))

      } else {

        Object.assign(
          targetList[this.editIndex],
          this.formData
        )

      }

      this.formDialog = false

    },


    // =================================
    // 刪除資料
    // =================================
    deleteItem(type, item) {

      var targetList = this.getTargetList(type)

      var index = targetList.indexOf(item)

      if (index === -1) {
        return
      }

      var confirmMessage = '確定要刪除此筆資料嗎？'

      if (!confirm(confirmMessage)) {
        return
      }

      targetList.splice(index, 1)

    }

  }

}
</script>


<style scoped>

/* ================================= */
/* 頁面基本設定 */
/* ================================= */

.equipment {
  width: 100%;
  color: #E2E8F0;
}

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

.page-tag {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #22D3EE;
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


/* ================================= */
/* 共用面板 */
/* ================================= */

.panel {
  width: 100%;
  background: #172438;
  border: 1px solid #263449;
  border-radius: 10px;
  padding: 20px;
  min-width: 0;
}

.equipment-tabs {
  margin-bottom: 5px;
}


/* ================================= */
/* Tab 內容 */
/* ================================= */

.tab-content {
  padding-top: 22px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
}

.section-header h3 {
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}

.section-header p {
  color: #64748B;
  font-size: 12px;
  margin: 5px 0 0;
}


/* ================================= */
/* 統計卡片 */
/* ================================= */

.mini-card {
  background: #101D30;
  border: 1px solid #263449;
  border-radius: 8px;
  padding: 18px;
  height: 100%;
}

.mini-label {
  color: #94A3B8;
  font-size: 13px;
}

.mini-value {
  font-size: 27px;
  font-weight: 700;
  margin-top: 12px;
}

.mini-value span {
  color: #94A3B8;
  font-size: 13px;
  font-weight: 400;
  margin-left: 5px;
}

.success-text {
  color: #22C55E;
}

.error-text {
  color: #EF4444;
}

.warning-text {
  color: #F59E0B;
}

.primary-text {
  color: #22D3EE;
}


/* ================================= */
/* 資料表 */
/* ================================= */

.equipment-table {
  background: transparent;
  color: #E2E8F0;
}

.equipment-table :deep(th) {
  color: #94A3B8 !important;
  white-space: nowrap;
}

.equipment-table :deep(td) {
  color: #E2E8F0;
  white-space: nowrap;
}

.equipment-table :deep(.v-data-table-footer) {
  color: #94A3B8;
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.production-number {
  color: #22D3EE;
  font-weight: 600;
}


/* ================================= */
/* Dialog */
/* ================================= */

.dialog-title {
  color: #E2E8F0;
  font-size: 20px;
  font-weight: 600;
  padding: 20px;
}

.dialog-content {
  padding: 24px 24px 10px;
}

.dialog-content :deep(.v-field__outline) {
  color: #475569;
}

.dialog-content :deep(.v-label) {
  /* color: #94A3B8; */
  color: #FFFFFF !important;
  opacity: 1;
}

/* Select 下拉選單 Label */
.dialog-content :deep(.v-select .v-field-label) {
  color: #FFFFFF !important;
  opacity: 1;
}

.dialog-content :deep(input) {
  color: #E2E8F0;
}

.form-hint {
  color: #94A3B8;
  font-size: 12px;
  margin-top: -5px;
}

.dialog-actions {
  padding: 14px 20px;
}


/* ================================= */
/* RWD */
/* ================================= */

@media (max-width: 768px) {

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .section-header {
    align-items: flex-start;
    flex-direction: column;
  }

}

@media (max-width: 480px) {

  .panel {
    padding: 14px;
  }

  .tab-content {
    padding-top: 16px;
  }

  .mini-card {
    padding: 14px;
  }

  .mini-value {
    font-size: 23px;
  }

}

</style>
