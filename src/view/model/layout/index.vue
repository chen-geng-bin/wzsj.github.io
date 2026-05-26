<!-- src/layouts/AdminLayout.vue -->
<template>
  <div class="admin-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ collapsed: isCollapsed }">
      <div class="logo">
        <span v-if="!isCollapsed">后台管理系统</span>
        <span v-else>⚡</span>
      </div>

      <el-menu :default-active="activeMenu" class="sidebar-menu" :collapse="isCollapsed" :collapse-transition="false"
        router>

        <el-menu-item index="/dashboard">
          <el-icon>
            <DataLine />
          </el-icon>
          <span>数据看板</span>
        </el-menu-item>

        <el-menu-item index="/products">
          <el-icon>
            <Goods />
          </el-icon>
          <span>商品管理</span>
        </el-menu-item>

        <el-menu-item index="/orders">
          <el-icon>
            <List />
          </el-icon>
          <span>订单列表</span>
        </el-menu-item>

      </el-menu>
    </aside>

    <!-- 主内容区 -->
    <div class="main-container">
      <!-- 顶部导航栏 -->
      <header class="header">
        <div class="header-left">
          <el-button :icon="isCollapsed ? 'Expand' : 'Fold'" @click="toggleSidebar" text />
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-badge :value="5" class="notification-badge">
            <el-button :icon="Bell" text @click="showNotifications" />
          </el-badge>

          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" :src="userAvatar" />
              <span class="nickname">{{ userNickname }}</span>
              <el-icon>
                <ArrowDown />
              </el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                <el-dropdown-item command="password">修改密码</el-dropdown-item>
                <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <!-- 内容区域 -->
      <main class="content">
        <router-view />
      </main>
    </div>

    <!-- 个人信息弹窗 -->
    <el-dialog v-model="profileDialogVisible" title="个人信息" width="500px" destroy-on-close>
      <UserProfile ref="userProfileRef" :user-info="userInfo" @update-avatar="handleUpdateAvatar"
        @update-password="handleUpdatePassword" />
      <template #footer>
        <el-button @click="profileDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveProfile">保存修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Goods, List, DataLine, Bell, ArrowDown, Fold, Expand
} from '@element-plus/icons-vue'
import UserProfile from '@/components/profile.vue'
import { useUserStore } from '@/stores/userstore'

const route = useRoute()
const userStore = useUserStore()

// 侧边栏折叠状态
const isCollapsed = ref(false)

// 弹窗状态
const profileDialogVisible = ref(false)
const userProfileRef = ref()

// 用户信息
const userInfo = ref({
  id: 1,
  nickname: '管理员',
  username: 'admin',
  email: 'admin@example.com',
  avatar: 'https://cube.elemecdn.com/0/88/03b164d2f2d4f0e7f564b591a8e8bpng.png'
})

// 计算属性
const activeMenu = computed(() => route.path)
const currentPageTitle = computed(() => {
  const titles = {
    '/products': '商品管理',
    '/orders': '订单列表',
    '/dashboard': '数据看板'
  }
  return titles[route.path] || '后台管理'
})

const userAvatar = computed(() => userInfo.value.avatar)
const userNickname = computed(() => userInfo.value.nickname)

// 切换侧边栏
const toggleSidebar = () => {
  isCollapsed.value = !isCollapsed.value
}

// 下拉菜单命令
const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      profileDialogVisible.value = true
      break
    case 'password':
      profileDialogVisible.value = true
      // 切换到修改密码标签页
      setTimeout(() => {
        userProfileRef.value?.switchToPassword()
      }, 100)
      break
    case 'logout':
      handleLogout()
      break
  }
}

// 退出登录
const handleLogout = () => {
  ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    // 清除用户信息
    userStore.clearUser()
    ElMessage.success('已退出登录')
    // 跳转到登录页
    // router.push('/login')
  })
}

// 显示通知
const showNotifications = () => {
  ElMessage.info('暂无新通知')
}

// 保存个人信息
const saveProfile = async () => {
  // 获取表单数据
  const formData = userProfileRef.value?.getFormData()
  if (formData) {
    // 保存修改
    if (formData.newPassword) {
      // 调用修改密码API
      await handleUpdatePassword(formData)
    }
    if (formData.avatar) {
      // 调用更新头像API
      await handleUpdateAvatar(formData.avatar)
    }
    if (formData.nickname !== userInfo.value.nickname) {
      // 调用更新昵称API
      userInfo.value.nickname = formData.nickname
    }
    if (formData.email !== userInfo.value.email) {
      // 调用更新邮箱API
      userInfo.value.email = formData.email
    }

    ElMessage.success('个人信息更新成功')
    profileDialogVisible.value = false
  }
}

// 更新头像
const handleUpdateAvatar = (avatarUrl) => {
  userInfo.value.avatar = avatarUrl
  // 调用API更新服务器头像
}

// 更新密码
const handleUpdatePassword = (passwordData) => {
  // 调用API修改密码
  console.log('修改密码:', passwordData)
  ElMessage.success('密码修改成功，请重新登录')
  // 可选：退出登录
  setTimeout(() => {
    handleLogout()
  }, 2000)
}

// 获取用户信息
const fetchUserInfo = async () => {
  // 从后端获取用户信息
  // const res = await api.getUserInfo()
  // userInfo.value = res.data
}

onMounted(() => {
  fetchUserInfo()
})
</script>

<style scoped>
.admin-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar {
  width: 240px;
  background: #304156;
  transition: width 0.3s;
  display: flex;
  flex-direction: column;
}

.sidebar.collapsed {
  width: 64px;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  color: #fff;
  background: #2b3a4a;
  transition: all 0.3s;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  background: #304156;
}

.sidebar-menu .el-menu-item {
  color: #bfcbd9;
}

.sidebar-menu .el-menu-item:hover,
.sidebar-menu .el-menu-item.is-active {
  color: #409eff;
  background: #263445;
}

/* 主容器样式 */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部导航栏 */
.header {
  height: 60px;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f5f5;
}

.nickname {
  font-size: 14px;
  color: #333;
}

.notification-badge {
  cursor: pointer;
}

/* 内容区域 */
.content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  background: #f0f2f5;
}

/* 响应式 */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    z-index: 1000;
    height: 100%;
  }

  .main-container {
    margin-left: 0;
  }
}
</style>