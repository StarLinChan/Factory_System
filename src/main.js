
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// Vuetify
import { createVuetify } from 'vuetify'
import 'vuetify/styles'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

// Highcharts
import Highcharts from 'highcharts'
import HighchartsVue from 'highcharts-vue'

// Vuetify 初始化
const vuetify = createVuetify({
  components,
  directives
})

// 建立 Vue App
const app = createApp(App)

// 註冊套件
app.use(router)
app.use(vuetify)
app.use(HighchartsVue, {
  tagName: 'highcharts'
})

// 啟動 Vue
app.mount('#app')
