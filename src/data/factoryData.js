
import { reactive } from 'vue'
import factoryDataRaw from './factoryData.json'

// 工廠共用資料
const factoryData = reactive({

    // ==============================
    // 1. 機台資料
    // ==============================
    machineList: factoryDataRaw.machineList,

    // ==============================
    // 2. Dashboard 統計卡片設定
    // ==============================
    get summaryCards() {

        // 計算機台總數
        var machineCount = this.machineList.length

        // 計算連線數量
        var connectedCount = this.machineList.filter(function (item) {
            return item.connection === '已連線'
        }).length

        // 計算今日產量
        var productionCount = this.productionData.reduce(function (total, item) {
            return total + Number(item.quantity)
        }, 0)

        // 計算異常警報數量
        var alarmCount = this.alarmEvents.length

        return [
            {
                key: 'machines',
                title: '機台總數',
                value: machineCount,
                unit: '台',
                description: 'Factory Machines',
                icon: 'mdi-cog',
                color: '#22D3EE'
            },
            {
                key: 'connections',
                title: '連線數量',
                value: connectedCount,
                unit: '台',
                description: 'Connected Machines',
                icon: 'mdi-lan-connect',
                color: '#22C55E'
            },
            {
                key: 'production',
                title: '今日產量',
                value: productionCount.toLocaleString(),
                unit: '件',
                description: 'Today Production',
                icon: 'mdi-chart-bar',
                color: '#3B82F6'
            },
            {
                key: 'alarms',
                title: '目前異常警報',
                value: alarmCount,
                unit: '筆',
                description: 'Active Alarms',
                icon: 'mdi-alert-circle',
                color: '#F59E0B'
            }
        ]
    },

    // ==============================
    // 3. 今日各時段產量
    // ==============================
    productionData: factoryDataRaw.productionData,

    // ==============================
    // 4. 異常事件資料
    // ==============================
    alarmEvents: factoryDataRaw.alarmEvents

})

export default factoryData

