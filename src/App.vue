<template>
  <v-app>
     <div class="factory-layout">

      <!-- 手機版背景遮罩 -->
      <div
        v-if="isMobile && drawer"
        class="mobile-backdrop"
        @click="drawer = false"
      ></div>

      <!-- 左側 Sidebar -->
      <aside
        v-if="!isMobile || drawer"
        class="sidebar"
      >
        <div class="sidebar-logo">
          <v-icon size="30" color="#22D3EE">
            mdi-factory
          </v-icon>
          <span>VIRTUAL FACTORY</span>
        </div>

        <div class="sidebar-divider"></div>

        <div class="menu-label">MAIN MENU</div>

        <router-link
          to="/dashboard"
          class="nav-link"
          @click="closeMobileMenu"
        >
          <v-icon>mdi-view-dashboard-outline</v-icon>
          <span>Dashboard</span>
        </router-link>

        <router-link
          to="/equipment"
          class="nav-link"
          @click="closeMobileMenu"
        >
          <v-icon>mdi-factory</v-icon>
          <span>Equipment</span>
        </router-link>

        <router-link
          to="/AgentLogs"
          class="nav-link"
          @click="closeMobileMenu"
        >
          <v-icon>mdi-database-outline</v-icon>
          <span>Data Management</span>
        </router-link>

        <router-link
          to="/AIAssistant"
          class="nav-link"
          @click="closeMobileMenu"
        >
          <v-icon>mdi-robot-outline</v-icon>
          <span>AI Agent</span>
        </router-link>

        <!-- 側邊欄底部 -->
        <div class="sidebar-footer">
          <v-icon color="#22C55E">
            mdi-server
          </v-icon>

          <div>
            <div class="footer-title">System Status</div>
            <div class="footer-status">
              All Systems Online
            </div>
          </div>
        </div>
      </aside>

      <!-- 右側內容 -->
      <div class="content-area">

        <!-- 上方 Header -->
        <header class="header">

          <div class="header-left">
            <v-btn
              icon
              variant="text"
              @click="drawer = !drawer"
              class="menu-toggle"
            >
              <v-icon>mdi-menu</v-icon>
            </v-btn>

            <span class="header-title">
              {{ currentPageTitle }}
            </span>
          </div>

          <div class="header-right">

            <!-- 通知 -->
            <div class="dropdown-wrapper">

              <v-btn
                icon
                variant="text"
                class="notification-btn"
                @click="notificationMenu = !notificationMenu"
              >
                <v-icon>mdi-bell-outline</v-icon>

                <span class="notification-badge">
                  3
                </span>
              </v-btn>

              <div
                v-if="notificationMenu"
                class="dropdown notification-dropdown"
              >
                <div class="dropdown-title">
                  Notifications
                </div>

                <div class="notification-item">
                  <v-icon color="#EF4444">
                    mdi-alert-circle-outline
                  </v-icon>

                  <div>
                    <div>設備異常警告</div>
                    <small>設備 A-102 發生異常</small>
                  </div>
                </div>

                <div class="notification-item">
                  <v-icon color="#22D3EE">
                    mdi-information-outline
                  </v-icon>

                  <div>
                    <div>生產通知</div>
                    <small>生產批次已完成</small>
                  </div>
                </div>

                <div class="notification-item">
                  <v-icon color="#22C55E">
                    mdi-check-circle-outline
                  </v-icon>

                  <div>
                    <div>系統訊息</div>
                    <small>系統運作正常</small>
                  </div>
                </div>
              </div>

            </div>

            <!-- 使用者選單 -->
            <div class="dropdown-wrapper">

              <v-btn
                variant="text"
                class="user-button"
                @click="userMenu = !userMenu"
              >
                <v-avatar size="32" color="#263449">
                  <v-icon>mdi-account</v-icon>
                </v-avatar>

                <span class="user-name">
                  {{ currentUser }}
                </span>

                <v-icon size="small">
                  mdi-chevron-down
                </v-icon>
              </v-btn>

              <div
                v-if="userMenu"
                class="dropdown user-dropdown"
              >
                <button
                  class="dropdown-button"
                  @click="openProfile"
                >
                  <v-icon>mdi-account-outline</v-icon>
                  個人資料
                </button>

                <button
                  class="dropdown-button"
                  @click="openSettings"
                >
                  <v-icon>mdi-cog-outline</v-icon>
                  系統設定
                </button>

                <div class="dropdown-divider"></div>

                <button
                  v-if="!isLoggedIn"
                  class="dropdown-button"
                  @click="openLogin"
                >
                  <v-icon>mdi-login</v-icon>
                  登入
                </button>

                <button
                  v-if="isLoggedIn"
                  class="dropdown-button logout-button"
                  @click="logout"
                >
                  <v-icon>mdi-logout</v-icon>
                  登出
                </button>
              </div>

            </div>
          </div>
        </header>

        <!-- 頁面內容 -->
        <main class="main-content">
          <router-view />
        </main>

      </div>
    </div>

    <!-- 登入彈跳視窗 -->
    <v-dialog
      v-model="loginDialog"
      max-width="420"
    >
      <v-card color="#172438" rounded="lg">

        <v-card-title class="login-title">
          <v-icon color="#22D3EE" class="mr-2">
            mdi-factory
          </v-icon>
          User Login
        </v-card-title>

        <v-divider color="#263449"></v-divider>

        <v-card-text class="login-content">

          <div class="input-label">Account</div>

          <v-text-field
            v-model="loginForm.account"
            placeholder="請輸入帳號"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            density="comfortable"
            color="#22D3EE"
            hide-details
          ></v-text-field>

          <div class="input-label">Password</div>

          <v-text-field
            v-model="loginForm.password"
            placeholder="請輸入密碼"
            prepend-inner-icon="mdi-lock-outline"
            type="password"
            variant="outlined"
            density="comfortable"
            color="#22D3EE"
            hide-details
          ></v-text-field>

        </v-card-text>

        <v-card-actions class="login-actions">

          <v-btn
            variant="text"
            @click="loginDialog = false"
          >
            取消
          </v-btn>

          <v-btn
            color="#0891B2"
            variant="flat"
            @click="login"
          >
            登入
          </v-btn>

        </v-card-actions>

      </v-card>
    </v-dialog>

    <!-- 個人資料視窗 -->
    <v-dialog
      v-model="profileDialog"
      max-width="400"
    >
      <v-card color="#172438">
        <v-card-title>個人資料</v-card-title>
        <v-card-text>
          使用者：{{ currentUser }}
          <br>
          帳號狀態：{{ isLoggedIn ? '已登入' : '訪客模式' }}
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="profileDialog = false">
            關閉
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- 系統設定視窗 -->
    <v-dialog
      v-model="settingsDialog"
      max-width="400"
    >
      <v-card color="#172438">
        <v-card-title>系統設定</v-card-title>
        <v-card-text>
          目前為前端展示版本，設定功能尚未開放。
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="settingsDialog = false">
            關閉
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>


   <!-- <router-view /> -->
   </v-app>
</template>

<script>
export default {
  data() {
    return {
      drawer: true,
      windowWidth: window.innerWidth,

      notificationMenu: false,
      userMenu: false,

      loginDialog: false,
      profileDialog: false,
      settingsDialog: false,

      isLoggedIn: false,
      currentUser: 'Guest',

      loginForm: {
        account: '',
        password: ''
      }
    }
  },

  computed: {
    isMobile() {
      return this.windowWidth < 960
    },

    currentPageTitle() {
      const path = this.$route.path

      if (path === '/dashboard') {
        return 'Dashboard'
      } else if (path === '/equipment') {
        return 'Equipment'
      } else if (path === '/data-management') {
        return 'Data Management'
      } else if (path === '/AIAssistant') {
        return 'AI Agent'
      }

      return 'Virtual Factory'
    }
  },

  methods: {
    updateWindowWidth() {
      this.windowWidth = window.innerWidth

      if (!this.isMobile) {
        this.drawer = true
      } else {
        this.drawer = false
      }
    },

    closeMobileMenu() {
      if (this.isMobile) {
        this.drawer = false
      }
    },

    openLogin() {
      this.userMenu = false
      this.loginDialog = true
    },

    login() {
      if (
        !this.loginForm.account ||
        !this.loginForm.password
      ) {
        alert('請輸入帳號及密碼')
        return
      }

      // 前端展示：暫時模擬登入
      this.currentUser = this.loginForm.account
      this.isLoggedIn = true

      this.loginDialog = false
      this.loginForm.account = ''
      this.loginForm.password = ''

      alert('前端模擬登入成功')
    },

    logout() {
      this.isLoggedIn = false
      this.currentUser = 'Guest'
      this.userMenu = false

      alert('已登出')
    },

    openProfile() {
      this.userMenu = false
      this.profileDialog = true
    },

    openSettings() {
      this.userMenu = false
      this.settingsDialog = true
    }
  },

  mounted() {
    window.addEventListener('resize', this.updateWindowWidth)

    this.updateWindowWidth()
  },

  beforeUnmount() {
    window.removeEventListener('resize', this.updateWindowWidth)
  }
}
</script>

<style>
/* 全站基本設定 */
html,
body,
#app {
  margin: 0;
  min-height: 100%;
  background: #0B1120;
  color: #E2E8F0;
  font-family: Arial, sans-serif;
}

.factory-layout {
  display: flex;
  min-height: 100vh;
  background: #0B1120;
}

/* Sidebar */
.sidebar {
  width: 260px;
  min-width: 260px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  background: #111C2E;
  border-right: 1px solid #263449;
}

.sidebar-logo {
  height: 68px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 22px;
  font-size: 14px;
  font-weight: bold;
  letter-spacing: 1px;
}
.sidebar-logo span{
  color: #E2E8F0 !important;
}

.sidebar-divider {
  border-top: 1px solid #263449;
}

.menu-label {
  color: #64748B;
  font-size: 11px;
  letter-spacing: 1px;
  padding: 24px 20px 12px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 4px 12px;
  padding: 12px 14px;
  border-radius: 8px;
  color: #94A3B8;
  text-decoration: none;
  font-size: 14px;
  transition: 0.2s;
}

.nav-link:hover {
  background: #1E293B;
  color: #E2E8F0;
}

.nav-link.router-link-active {
  background: #164E63;
  color: #22D3EE;
}

.sidebar-footer {
  margin-top: auto;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-top: 1px solid #263449;
}

.footer-title {
  font-size: 12px;
  color: #94A3B8;
}

.footer-status {
  font-size: 11px;
  color: #22C55E;
  margin-top: 4px;
}

/* 右側內容 */
.content-area {
  width: calc(100% - 260px);
  margin-left: 260px;
  min-height: 100vh;
}

/* Header */
.header {
  height: 68px;
  box-sizing: border-box;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #111C2E;
  color: #E2E8F0;
  border-bottom: 1px solid #263449;
  position: sticky;
  top: 0;
  z-index: 50;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
}

.header-title {
  font-size: 16px;
  font-weight: 600;
}

.header-right {
  gap: 12px;
}

.menu-toggle {
  display: none;
  color: #E2E8F0;
  margin-right: 8px;
}

.notification-btn {
  position: relative;
  overflow: visible !important;
  color: #E2E8F0;
}

.notification-badge {
  position: absolute;
  top: 2px;
  right: 0;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #EF4444;
  color: white;
  border-radius: 20px;
  font-size: 10px;
  font-weight: bold;
}

.user-button {
  color: #E2E8F0;
}

.user-name {
  margin: 0 8px;
  font-size: 13px;
}

/* 下拉選單 */
.dropdown-wrapper {
  position: relative;
}

.dropdown {
  position: absolute;
  top: 48px;
  right: 0;
  z-index: 200;
  background: #172438;
  border: 1px solid #263449;
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  overflow: hidden;
}

.notification-dropdown {
  width: 290px;
}

.user-dropdown {
  width: 190px;
}

.dropdown-title {
  padding: 14px;
  font-size: 13px;
  font-weight: bold;
  border-bottom: 1px solid #263449;
}

.notification-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  font-size: 13px;
  border-bottom: 1px solid #263449;
}

.notification-item small {
  display: block;
  color: #94A3B8;
  margin-top: 5px;
}

.dropdown-button {
  width: 100%;
  padding: 12px 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: none;
  background: transparent;
  color: #E2E8F0;
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}

.dropdown-button:hover {
  background: #263449;
}

.dropdown-divider {
  border-top: 1px solid #263449;
}

.logout-button {
  color: #F87171;
}

/* Main Content */
.main-content {
  min-height: calc(100vh - 68px);
  padding: 24px;
  box-sizing: border-box;
  background: #0B1120;
}

/* 登入視窗 */
.login-title {
  display: flex;
  align-items: center;
  padding: 22px;
  color: #E2E8F0;
}

.login-content {
  padding: 24px;
}

.input-label {
  font-size: 13px;
  color: #CBD5E1;
  margin-bottom: 8px;
}

.login-actions {
  padding: 0 24px 20px;
}

/* 手機版 */
.mobile-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  z-index: 90;
}

@media (max-width: 959px) {
  .sidebar {
    z-index: 100;
    box-shadow: 8px 0 24px rgba(0, 0, 0, 0.3);
  }

  .content-area {
    width: 100%;
    margin-left: 0;
  }

  .menu-toggle {
    display: inline-flex;
  }

  .header {
    padding: 0 12px;
  }

  .main-content {
    padding: 16px;
  }
}

@media (max-width: 600px) {
  .header-title {
    font-size: 14px;
  }

  .header-right {
    gap: 4px;
  }

  .user-name {
    display: none;
  }

  .notification-dropdown {
    width: 270px;
    right: -45px;
  }
}
</style>
