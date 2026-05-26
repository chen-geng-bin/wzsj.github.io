<!-- src/views/ProductManage.vue -->
<template>
  <div class="product-manage">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>商品列表</span>
          <el-button type="primary" style="margin-left:2vw;">新增商品</el-button>
        </div>
      </template>

      <el-table :data="productList" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="price" label="价格" width="120" />
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column label="操作" width="150">
          <template #default>
            <el-button type="primary" link>编辑</el-button>
            <el-button type="danger" link>删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const productList = ref([
  { id: 1, name: '商品1', price: 99, stock: 100 },
  { id: 2, name: '商品2', price: 199, stock: 50 }
])
</script>