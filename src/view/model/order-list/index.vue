<!-- src/views/OrderList.vue -->
<template>
  <div class="order-list">
    <el-card>
      <template #header>
        <span>订单列表</span>
      </template>

      <el-table :data="orderList" stripe>
        <el-table-column prop="id" label="订单号" width="180" />
        <el-table-column prop="amount" label="金额" width="120" />
        <el-table-column prop="status" label="状态" width="100" />
        <el-table-column prop="createTime" label="下单时间" width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const orderList = ref([
  { id: 'ORD001', amount: 299, status: '已完成', createTime: '2024-01-01 10:00' },
  { id: 'ORD002', amount: 499, status: '处理中', createTime: '2024-01-02 11:00' }
])
</script>