<!-- src/components/UserProfile.vue -->
<template>
  <div class="user-profile">
    <el-tabs v-model="activeTab">
      <!-- 基本信息标签页 -->
      <el-tab-pane label="基本信息" name="info">
        <el-form :model="formData" label-width="80px">
          <el-form-item label="昵称">
            <el-input v-model="formData.nickname" placeholder="请输入昵称" />
          </el-form-item>

          <el-form-item label="邮箱">
            <el-input v-model="formData.email" placeholder="请输入邮箱" />
          </el-form-item>

          <el-form-item label="头像">
            <div class="avatar-upload">
              <el-avatar :size="80" :src="formData.avatar" />
              <el-button type="primary" @click="handleUploadAvatar" style="margin-left: 20px">
                上传头像
              </el-button>
              <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="onFileChange" />
            </div>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <!-- 修改密码标签页 -->
      <el-tab-pane label="修改密码" name="password">
        <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
          <el-form-item label="原密码" prop="oldPassword">
            <el-input v-model="passwordForm.oldPassword" type="password" placeholder="请输入原密码" show-password />
          </el-form-item>

          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="passwordForm.newPassword" type="password" placeholder="请输入新密码" show-password />
          </el-form-item>

          <el-form-item label="确认新密码" prop="confirmPassword">
            <el-input v-model="passwordForm.confirmPassword" type="password" placeholder="请再次输入新密码" show-password />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  userInfo: {
    type: Object,
    default: () => ({
      nickname: '',
      email: '',
      avatar: ''
    })
  }
})

const emit = defineEmits(['update-avatar', 'update-password'])

const activeTab = ref('info')
const fileInput = ref(null)

// 基本信息表单
const formData = reactive({
  nickname: props.userInfo.nickname,
  email: props.userInfo.email,
  avatar: props.userInfo.avatar
})

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 监听props变化
watch(() => props.userInfo, (newVal) => {
  formData.nickname = newVal.nickname
  formData.email = newVal.email
  formData.avatar = newVal.avatar
}, { immediate: true, deep: true })

// 密码验证规则
const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20个字符之间', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在6-20个字符之间', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

// 上传头像
const handleUploadAvatar = () => {
  fileInput.value.click()
}

const onFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      ElMessage.error('请上传图片文件')
      return
    }

    // 验证文件大小（限制2MB）
    if (file.size > 2 * 1024 * 1024) {
      ElMessage.error('图片大小不能超过2MB')
      return
    }

    // 转换为base64预览
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.avatar = e.target.result
      emit('update-avatar', e.target.result)
    }
    reader.readAsDataURL(file)

    // 清空input，允许重新上传同一文件
    event.target.value = ''
  }
}

// 切换到密码标签页
const switchToPassword = () => {
  activeTab.value = 'password'
}

// 获取表单数据
const getFormData = () => {
  // 验证密码表单
  if (activeTab.value === 'password') {
    // 如果有填写密码，验证并返回
    if (passwordForm.newPassword) {
      if (!passwordForm.oldPassword) {
        ElMessage.error('请输入原密码')
        return null
      }
      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        ElMessage.error('两次输入密码不一致')
        return null
      }
      if (passwordForm.newPassword.length < 6) {
        ElMessage.error('新密码长度至少6位')
        return null
      }
      return {
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      }
    }
  }

  // 返回基本信息
  return {
    nickname: formData.nickname,
    email: formData.email,
    avatar: formData.avatar,
    newPassword: passwordForm.newPassword
  }
}

// 暴露方法给父组件
defineExpose({
  switchToPassword,
  getFormData
})
</script>

<style scoped>
.user-profile {
  padding: 20px;
}

.avatar-upload {
  display: flex;
  align-items: center;
}

.avatar-upload .el-avatar {
  border: 1px solid #ddd;
}
</style>