<!-- DataDashboard.vue -->
<template>
  <div class="dashboard-container">
    <h1 class="dashboard-title">📊 数据看板</h1>

    <!-- 统计卡片区域 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue">
          <el-icon>
            <User />
          </el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">总用户数</div>
          <div class="stat-value">{{ stats.totalUsers }}</div>
          <div class="stat-trend positive">
            ↑ {{ stats.userGrowth }}% 较上月
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">
          <el-icon>
            <ShoppingCart />
          </el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">总订单数</div>
          <div class="stat-value">{{ stats.totalOrders }}</div>
          <div class="stat-trend positive">
            ↑ {{ stats.orderGrowth }}% 较上月
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon orange">
          <el-icon>
            <Money />
          </el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">成交总额</div>
          <div class="stat-value">¥{{ formatMoney(stats.totalAmount) }}</div>
          <div class="stat-trend positive">
            ↑ {{ stats.amountGrowth }}% 较上月
          </div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <el-icon>
            <TrendCharts />
          </el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">客单价</div>
          <div class="stat-value">¥{{ formatMoney(stats.averageOrderValue) }}</div>
          <div class="stat-trend neutral">
            {{ stats.aovGrowth > 0 ? '↑' : '↓' }} {{ Math.abs(stats.aovGrowth) }}% 较上月
          </div>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-grid">
      <!-- 成交金额趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>📈 成交金额趋势</h3>
          <el-radio-group v-model="amountTimeRange" size="small" @change="fetchData">
            <el-radio-button value="week">近7天</el-radio-button>
            <el-radio-button value="month">近30天</el-radio-button>
            <el-radio-button value="quarter">近90天</el-radio-button>
          </el-radio-group>
        </div>
        <div ref="amountChartRef" class="chart-container"></div>
      </div>

      <!-- 用户增长趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>👥 用户增长趋势</h3>
          <el-radio-group v-model="userTimeRange" size="small" @change="fetchData">
            <el-radio-button value="week">近7天</el-radio-button>
            <el-radio-button value="month">近30天</el-radio-button>
            <el-radio-button value="quarter">近90天</el-radio-button>
          </el-radio-group>
        </div>
        <div ref="userChartRef" class="chart-container"></div>
      </div>

      <!-- 订单统计趋势图 -->
      <div class="chart-card">
        <div class="chart-header">
          <h3>📦 订单统计趋势</h3>
          <el-radio-group v-model="orderTimeRange" size="small" @change="fetchData">
            <el-radio-button value="week">近7天</el-radio-button>
            <el-radio-button value="month">近30天</el-radio-button>
            <el-radio-button value="quarter">近90天</el-radio-button>
          </el-radio-group>
        </div>
        <div ref="orderChartRef" class="chart-container"></div>
      </div>
    </div>

    <!-- 最近订单表格 -->
    <div class="recent-orders">
      <div class="section-header">
        <h3>🕒 最近订单</h3>
        <el-button type="primary" link @click="viewAllOrders">查看全部</el-button>
      </div>
      <el-table :data="recentOrders" stripe style="width: 100%">
        <el-table-column prop="id" label="订单号" width="180" />
        <el-table-column prop="userName" label="用户" width="120" />
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="{ row }">
            ¥{{ formatMoney(row.amount) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="下单时间" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="primary" link @click="viewOrderDetail(row.id)">
              查看详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { User, ShoppingCart, Money, TrendCharts } from '@element-plus/icons-vue'

// 数据状态
const stats = ref({
  totalUsers: 0,
  totalOrders: 0,
  totalAmount: 0,
  averageOrderValue: 0,
  userGrowth: 0,
  orderGrowth: 0,
  amountGrowth: 0,
  aovGrowth: 0
})

// 时间范围选择
const amountTimeRange = ref('month')
const userTimeRange = ref('month')
const orderTimeRange = ref('month')

// 图表实例
const amountChartRef = ref(null)
const userChartRef = ref(null)
const orderChartRef = ref(null)
let amountChart = null
let userChart = null
let orderChart = null

// 最近订单数据
const recentOrders = ref([])

// 格式化金额
const formatMoney = (value) => {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 获取订单状态类型
const getStatusType = (status) => {
  const types = {
    'pending': 'warning',
    'paid': 'success',
    'shipped': 'primary',
    'delivered': 'success',
    'cancelled': 'danger'
  }
  return types[status] || 'info'
}

// 获取订单状态文本
const getStatusText = (status) => {
  const texts = {
    'pending': '待付款',
    'paid': '已付款',
    'shipped': '已发货',
    'delivered': '已送达',
    'cancelled': '已取消'
  }
  return texts[status] || status
}

// 模拟 API 调用 - 实际项目中替换为真实 API
const fetchDashboardData = async () => {
  // 模拟加载数据
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        stats: {
          totalUsers: 12580,
          totalOrders: 8942,
          totalAmount: 1256800,
          averageOrderValue: 140.60,
          userGrowth: 12.5,
          orderGrowth: 8.3,
          amountGrowth: 15.2,
          aovGrowth: 5.6
        }
      })
    }, 500)
  })
}

// 获取趋势数据
const fetchTrendData = async (type, range) => {
  // 生成模拟数据
  const dates = []
  const values = []
  const now = new Date()
  const days = range === 'week' ? 7 : range === 'month' ? 30 : 90

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)

    // 生成随机数据
    if (type === 'amount') {
      values.push(Math.floor(Math.random() * 50000) + 10000)
    } else if (type === 'user') {
      values.push(Math.floor(Math.random() * 200) + 50)
    } else {
      values.push(Math.floor(Math.random() * 300) + 100)
    }
  }

  return { dates, values }
}

// 获取最近订单
const fetchRecentOrders = async () => {
  // 模拟最近订单数据
  const orders = []
  for (let i = 0; i < 10; i++) {
    orders.push({
      id: `ORD${String(i + 1).padStart(6, '0')}`,
      userName: `用户${i + 1}`,
      amount: Math.floor(Math.random() * 500) + 50,
      status: ['pending', 'paid', 'shipped', 'delivered'][Math.floor(Math.random() * 4)],
      createTime: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleString()
    })
  }
  recentOrders.value = orders
}

// 初始化成交金额图表
const initAmountChart = () => {
  if (amountChartRef.value) {
    amountChart = echarts.init(amountChartRef.value)
    amountChart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: [],
        axisLabel: {
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        name: '金额 (元)',
        axisLabel: {
          formatter: (value) => `¥${value.toLocaleString()}`
        }
      },
      series: [
        {
          name: '成交金额',
          type: 'line',
          data: [],
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#5470c6'
          },
          areaStyle: {
            opacity: 0.3,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#5470c6' },
              { offset: 1, color: '#ffffff' }
            ])
          }
        }
      ]
    })
  }
}

// 初始化用户增长图表
const initUserChart = () => {
  if (userChartRef.value) {
    userChart = echarts.init(userChartRef.value)
    userChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: [],
        axisLabel: {
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        name: '用户数 (人)'
      },
      series: [
        {
          name: '新增用户',
          type: 'bar',
          data: [],
          itemStyle: {
            color: '#91cc75',
            borderRadius: [5, 5, 0, 0]
          }
        },
        {
          name: '累计用户',
          type: 'line',
          data: [],
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#fac858'
          }
        }
      ]
    })
  }
}

// 初始化订单统计图表
const initOrderChart = () => {
  if (orderChartRef.value) {
    orderChart = echarts.init(orderChartRef.value)
    orderChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: [],
        axisLabel: {
          rotate: 45
        }
      },
      yAxis: {
        type: 'value',
        name: '订单数 (单)'
      },
      series: [
        {
          name: '订单数量',
          type: 'line',
          data: [],
          smooth: true,
          symbol: 'circle',
          symbolSize: 8,
          itemStyle: {
            color: '#ee6666'
          },
          areaStyle: {
            opacity: 0.3,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#ee6666' },
              { offset: 1, color: '#ffffff' }
            ])
          }
        }
      ]
    })
  }
}

// 更新图表数据
const updateCharts = async () => {
  // 更新成交金额图表
  const amountData = await fetchTrendData('amount', amountTimeRange.value)
  if (amountChart) {
    amountChart.setOption({
      xAxis: { data: amountData.dates },
      series: [{ data: amountData.values }]
    })
  }

  // 更新用户增长图表
  const userData = await fetchTrendData('user', userTimeRange.value)
  if (userChart) {
    // 生成累计用户数据
    let cumulative = 0
    const cumulativeData = userData.values.map(value => {
      cumulative += value
      return cumulative
    })

    userChart.setOption({
      xAxis: { data: userData.dates },
      series: [
        { data: userData.values },
        { data: cumulativeData }
      ]
    })
  }

  // 更新订单统计图表
  const orderData = await fetchTrendData('order', orderTimeRange.value)
  if (orderChart) {
    orderChart.setOption({
      xAxis: { data: orderData.dates },
      series: [{ data: orderData.values }]
    })
  }
}

// 加载所有数据
const loadData = async () => {
  try {
    // 加载统计数据
    const dashboardData = await fetchDashboardData()
    stats.value = dashboardData.stats

    // 加载最近订单
    await fetchRecentOrders()

    // 更新图表
    await updateCharts()

    ElMessage.success('数据加载成功')
  } catch (error) {
    console.error('数据加载失败:', error)
    ElMessage.error('数据加载失败')
  }
}

// 查看全部订单
const viewAllOrders = () => {
  ElMessage.info('跳转到订单管理页面')
  // 实际项目中可以路由跳转
  // router.push('/orders')
}

// 查看订单详情
const viewOrderDetail = (orderId) => {
  ElMessage.info(`查看订单 ${orderId} 详情`)
  // 实际项目中可以路由跳转
  // router.push(`/orders/${orderId}`)
}

// 窗口大小改变时重新调整图表
const handleResize = () => {
  [amountChart, userChart, orderChart].forEach(chart => {
    if (chart) chart.resize()
  })
}

// 监听时间范围变化，重新加载数据
watch([amountTimeRange, userTimeRange, orderTimeRange], () => {
  updateCharts()
})

// 组件挂载后初始化
onMounted(() => {
  initAmountChart()
  initUserChart()
  initOrderChart()
  loadData()
  window.addEventListener('resize', handleResize)
})

// 组件销毁前清理
import { onUnmounted } from 'vue'
onUnmounted(() => {
  [amountChart, userChart, orderChart].forEach(chart => {
    if (chart) {
      chart.dispose()
    }
  })
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.dashboard-title {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

/* 统计卡片网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 20px 0 rgba(0, 0, 0, 0.15);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
}

.stat-icon.blue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-icon.green {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.stat-icon.orange {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: white;
}

.stat-icon.purple {
  background: linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%);
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-trend {
  font-size: 12px;
}

.stat-trend.positive {
  color: #67c23a;
}

.stat-trend.neutral {
  color: #909399;
}

/* 图表区域 */
.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.chart-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.chart-container {
  width: 100%;
  height: 400px;
}

/* 最近订单区域 */
.recent-orders {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #ebeef5;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-container {
    padding: 10px;
  }
}
</style>