<template>
  <div class="dashboard-container">
    <h1 class="dashboard-title">数据看板</h1>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon blue">
          <el-icon><User /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">总用户数</div>
          <div class="stat-value">{{ stats.totalUsers }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon green">
          <el-icon><ShoppingCart /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">总订单数</div>
          <div class="stat-value">{{ stats.totalOrders }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon orange">
          <el-icon><Money /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">成交总额</div>
          <div class="stat-value">¥{{ formatMoney(stats.totalAmount) }}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon purple">
          <el-icon><TrendCharts /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">商品数量</div>
          <div class="stat-value">{{ stats.totalProducts }}</div>
        </div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="chart-card">
        <div class="chart-header">
          <h3>成交金额趋势</h3>
          <el-radio-group v-model="timeRange" size="small">
            <el-radio-button value="week">近7天</el-radio-button>
            <el-radio-button value="month">近30天</el-radio-button>
          </el-radio-group>
        </div>
        <div ref="chartRef" class="chart-container"></div>
      </div>

      <div class="chart-card">
        <div class="chart-header">
          <h3>订单状态分布</h3>
        </div>
        <div ref="pieChartRef" class="chart-container"></div>
      </div>
    </div>

    <div class="recent-orders">
      <div class="section-header">
        <h3>最近订单</h3>
        <el-button type="primary" link @click="router.push('/orders')">查看全部</el-button>
      </div>
      <el-table :data="recentOrders" stripe style="width: 100%">
        <el-table-column prop="order_id" label="订单号" width="200" />
        <el-table-column prop="contact_name" label="联系人" width="120" />
        <el-table-column prop="final_price" label="金额" width="120">
          <template #default="{ row }">¥{{ row.final_price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getOrderStatusType(row.status)">{{ getOrderStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="下单时间" width="180">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { User, ShoppingCart, Money, TrendCharts } from '@element-plus/icons-vue'
import { getOrderStatusText, getOrderStatusType } from '@/types'
import { getOrders } from '@/api/order'
import { getCommodities } from '@/api/product'
import { useUserStore } from '@/stores/userstore'

const router = useRouter()
const userStore = useUserStore()

const stats = ref({
  totalUsers: 0,
  totalOrders: 0,
  totalAmount: 0,
  totalProducts: 0
})

const timeRange = ref('week')
const chartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)
let lineChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

const recentOrders = ref<any[]>([])

function formatMoney(value: number): string {
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}

async function fetchStats() {
  try {
    if (userStore.userId) {
      const ordersRes = await getOrders({ user_id: userStore.userId, page: 1, page_size: 100 })
      stats.value.totalOrders = ordersRes.total
      stats.value.totalAmount = ordersRes.orders.reduce((sum, o) => sum + o.final_price, 0)
      recentOrders.value = ordersRes.orders.slice(0, 10)
    }
    
    const productsRes = await getCommodities({ page: 1, page_size: 100 })
    stats.value.totalProducts = productsRes.commodities.length
    stats.value.totalUsers = 1
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

function initLineChart() {
  if (!chartRef.value) return
  lineChart = echarts.init(chartRef.value)
  
  const days = timeRange.value === 'week' ? 7 : 30
  const dates: string[] = []
  const values: number[] = []
  const now = new Date()
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    dates.push(`${date.getMonth() + 1}/${date.getDate()}`)
    values.push(Math.floor(Math.random() * 1000) + 100)
  }
  
  lineChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value', name: '金额(元)' },
    series: [{
      name: '成交金额',
      type: 'line',
      data: values,
      smooth: true,
      areaStyle: { opacity: 0.3 }
    }]
  })
}

function initPieChart() {
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)
  
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [{
      name: '订单状态',
      type: 'pie',
      radius: '50%',
      data: [
        { value: recentOrders.value.filter(o => o.status === 0).length, name: '待付款' },
        { value: recentOrders.value.filter(o => o.status === 1).length, name: '已付款' },
        { value: recentOrders.value.filter(o => o.status === 2).length, name: '制作中' },
        { value: recentOrders.value.filter(o => o.status === 3).length, name: '已完成' },
        { value: recentOrders.value.filter(o => o.status === 6).length, name: '已取消' }
      ]
    }]
  })
}

function handleResize() {
  lineChart?.resize()
  pieChart?.resize()
}

watch(timeRange, () => {
  initLineChart()
})

onMounted(() => {
  fetchStats().then(() => {
    initLineChart()
    initPieChart()
  })
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  lineChart?.dispose()
  pieChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f0f9ff;
  min-height: 100vh;
}

.dashboard-title {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: 600;
  color: #1e293b;
}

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
  border: 1px solid #e0f2fe;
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

.stat-icon.blue { background: #dbeafe; color: #2563eb; }
.stat-icon.green { background: #dcfce7; color: #16a34a; }
.stat-icon.orange { background: #fef3c7; color: #f59e0b; }
.stat-icon.purple { background: #e9d5ff; color: #8b5cf6; }

.stat-info { flex: 1; }
.stat-label { font-size: 14px; color: #64748b; margin-bottom: 8px; }
.stat-value { font-size: 28px; font-weight: bold; color: #1e293b; }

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
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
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
  height: 300px;
}

.recent-orders {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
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

@media (max-width: 768px) {
  .charts-grid { grid-template-columns: 1fr; }
  .stats-grid { grid-template-columns: 1fr; }
}
</style>