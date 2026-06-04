<template>
  <div class="order-list">
    <el-card class="search-card">
      <div class="search-row">
        <el-input v-model="searchForm.keyword" placeholder="请输入订单号" class="search-input" @keyup.enter="handleSearch">
          <template #append>
            <el-button @click="handleSearch" type="primary">搜索</el-button>
          </template>
        </el-input>
        <el-select v-model="searchForm.status" placeholder="选择状态" class="status-select" clearable>
          <el-option label="全部" value="" />
          <el-option label="待付款" :value="0" />
          <el-option label="已付款" :value="1" />
          <el-option label="制作中" :value="2" />
          <el-option label="已完成" :value="3" />
          <el-option label="已退款" :value="4" />
          <el-option label="退款中" :value="5" />
          <el-option label="已取消" :value="6" />
        </el-select>
      </div>
    </el-card>

    <el-card>
      <template #header>
        <span>订单列表</span>
        <span class="total-count">共 {{ total }} 条订单</span>
      </template>

      <el-table :data="orderList" stripe :loading="loading">
        <el-table-column prop="order_id" label="订单号" width="200" />
        <el-table-column prop="contact_name" label="联系人" width="120" />
        <el-table-column prop="contact_phone" label="联系电话" width="130" />
        <el-table-column prop="final_price" label="金额" width="120">
          <template #default="{ row }">¥{{ row.final_price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="status" label="订单状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getOrderStatusType(row.status)">{{ getOrderStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="payment_status" label="支付状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getPaymentStatusType(row.payment_status)">{{ getPaymentStatusText(row.payment_status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="下单时间" width="180">
          <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="openDetailModal(row)">详情</el-button>
            <el-button v-if="row.status < 3" type="success" link @click="openStatusModal(row)">变更状态</el-button>
            <el-button v-if="row.status === 0" type="danger" link @click="handleCancel(row)">取消</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.page_size" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next, jumper" @size-change="handleSizeChange" @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-dialog v-model="detailModalVisible" title="订单详情" width="700px" destroy-on-close>
      <div v-if="currentOrder" class="order-detail">
        <div class="detail-header">
          <div class="order-info">
            <span class="order-id">订单号：{{ currentOrder.order_id }}</span>
            <el-tag :type="getOrderStatusType(currentOrder.status)" class="status-tag">{{ getOrderStatusText(currentOrder.status) }}</el-tag>
          </div>
          <div class="order-time">
            <p>下单时间：{{ formatDate(currentOrder.created_at) }}</p>
            <p v-if="currentOrder.payment_time">支付时间：{{ formatDate(currentOrder.payment_time) }}</p>
          </div>
        </div>

        <div class="detail-section">
          <h4>联系信息</h4>
          <div class="user-info">
            <p><span class="label">联系人：</span>{{ currentOrder.contact_name }}</p>
            <p><span class="label">联系电话：</span>{{ currentOrder.contact_phone }}</p>
            <p><span class="label">配送地址：</span>{{ currentOrder.delivery_address }}</p>
            <p v-if="currentOrder.note"><span class="label">备注：</span>{{ currentOrder.note }}</p>
          </div>
        </div>

        <div class="detail-section">
          <h4>商品清单</h4>
          <el-table :data="currentOrder.items" border>
            <el-table-column prop="commodity_name" label="商品名称" />
            <el-table-column prop="spec" label="规格" width="120">
              <template #default="{ row }">{{ row.spec || '-' }}</template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80" />
            <el-table-column prop="price" label="单价" width="100">
              <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
            </el-table-column>
            <el-table-column prop="subtotal" label="小计" width="100">
              <template #default="{ row }">¥{{ row.subtotal.toFixed(2) }}</template>
            </el-table-column>
          </el-table>
        </div>

        <div class="detail-footer">
          <div class="price-info">
            <p>商品总额：¥{{ currentOrder.total_price.toFixed(2) }}</p>
            <p v-if="currentOrder.discount_price > 0">优惠金额：¥{{ currentOrder.discount_price.toFixed(2) }}</p>
            <p class="final-price">实付金额：¥{{ currentOrder.final_price.toFixed(2) }}</p>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailModalVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statusModalVisible" title="变更订单状态" width="400px" destroy-on-close>
      <div v-if="currentOrder">
        <p class="current-status">
          当前状态：
          <el-tag :type="getOrderStatusType(currentOrder.status)">{{ getOrderStatusText(currentOrder.status) }}</el-tag>
        </p>
        <el-form :model="statusForm">
          <el-form-item label="新状态" required>
            <el-select v-model="statusForm.newStatus" placeholder="请选择新状态">
              <el-option label="待付款" :value="0" />
              <el-option label="已付款" :value="1" />
              <el-option label="制作中" :value="2" />
              <el-option label="已完成" :value="3" />
              <el-option label="已取消" :value="6" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="statusModalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleStatusUpdate">确认变更</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { Order, OrderStatusUpdate } from '@/types'
import { getOrderStatusText, getOrderStatusType, getPaymentStatusText, getPaymentStatusType } from '@/types'
import { getOrders, getOrder, updateOrderStatus, cancelOrder } from '@/api/order'
import { useUserStore } from '@/stores/userstore'

const router = useRouter()
const userStore = useUserStore()

const searchForm = reactive({
  keyword: '',
  status: '' as number | ''
})

const orderList = ref<Order[]>([])
const total = ref(0)
const loading = ref(false)

const pagination = reactive({
  page: 1,
  page_size: 10
})

const detailModalVisible = ref(false)
const statusModalVisible = ref(false)
const currentOrder = ref<Order | null>(null)

const statusForm = reactive({
  newStatus: 0
})

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}

async function fetchOrders() {
  if (!userStore.userId) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  loading.value = true
  try {
    const res = await getOrders({
      user_id: userStore.userId,
      status: searchForm.status || undefined,
      page: pagination.page,
      page_size: pagination.page_size
    })
    orderList.value = res.orders
    total.value = res.total
  } catch (error: any) {
    ElMessage.error(error.message || '获取订单列表失败')
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.page = 1
  fetchOrders()
}

function handleSizeChange(size: number) {
  pagination.page_size = size
  pagination.page = 1
  fetchOrders()
}

function handlePageChange(page: number) {
  pagination.page = page
  fetchOrders()
}

async function openDetailModal(order: Order) {
  try {
    currentOrder.value = await getOrder(order.id, userStore.userId)
    detailModalVisible.value = true
  } catch (error: any) {
    ElMessage.error(error.message || '获取订单详情失败')
  }
}

function openStatusModal(order: Order) {
  currentOrder.value = order
  statusForm.newStatus = order.status
  statusModalVisible.value = true
}

async function handleStatusUpdate() {
  if (!currentOrder.value) return
  
  loading.value = true
  try {
    await updateOrderStatus(currentOrder.value.id, userStore.userId, { status: statusForm.newStatus } as OrderStatusUpdate)
    ElMessage.success('状态更新成功')
    statusModalVisible.value = false
    fetchOrders()
  } catch (error: any) {
    ElMessage.error(error.message || '更新状态失败')
  } finally {
    loading.value = false
  }
}

async function handleCancel(order: Order) {
  try {
    await ElMessageBox.confirm('确定要取消该订单吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cancelOrder(order.id, userStore.userId)
    ElMessage.success('订单已取消')
    fetchOrders()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '取消订单失败')
    }
  }
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.order-list {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.search-row {
  display: flex;
  gap: 16px;
  align-items: center;
}

.search-input {
  width: 300px;
}

.status-select {
  width: 150px;
}

.total-count {
  margin-left: auto;
  color: #909399;
  font-size: 14px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}

.order-detail {
  padding: 10px 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 15px;
}

.order-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.order-id {
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}

.status-tag {
  font-size: 12px;
}

.order-time {
  text-align: right;
}

.order-time p {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.user-info p {
  margin: 8px 0;
  font-size: 14px;
}

.user-info .label {
  color: #909399;
}

.detail-footer {
  padding-top: 15px;
  border-top: 1px solid #ebeef5;
}

.price-info {
  text-align: right;
}

.price-info p {
  margin: 8px 0;
  font-size: 14px;
}

.final-price {
  font-size: 18px;
  font-weight: bold;
  color: #e6a23c;
}

.current-status {
  margin-bottom: 16px;
  font-size: 14px;
}

.current-status .el-tag {
  margin-left: 8px;
}
</style>