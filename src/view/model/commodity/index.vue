<<template>
  <div class="product-manage">
    <el-card class="search-card">
      <div class="search-row">
        <el-input v-model="searchForm.keyword" placeholder="请输入商品名称" class="search-input" @keyup.enter="handleSearch">
          <template #append>
            <el-button @click="handleSearch" type="primary">搜索</el-button>
          </template>
        </el-input>
        <el-select v-model="searchForm.category_id" placeholder="选择分类" class="category-select" clearable>
          <el-option label="全部" value="" />
          <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
        </el-select>
        <el-button type="primary" :icon="Plus" @click="openAddModal">新增商品</el-button>
        <el-button type="success" :icon="Plus" @click="openCategoryModal">分类管理</el-button>
      </div>
    </el-card>

    <el-card>
      <template #header>
        <span>商品列表</span>
        <span class="total-count">共 {{ total }} 件商品</span>
      </template>

      <el-table :data="productList" stripe :loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="商品名称" min-width="200" />
        <el-table-column prop="price" label="价格" width="120">
          <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
        </el-table-column>
        <el-table-column prop="original_price" label="原价" width="120">
          <template #default="{ row }">{{ row.original_price ? '¥' + row.original_price.toFixed(2) : '-' }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column prop="sales" label="销量" width="100" />
        <el-table-column prop="category_id" label="分类" width="120">
          <template #default="{ row }">
            <el-tag>{{ getCategoryName(row.category_id) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="is_active" label="状态" width="140">
          <template #default="{ row }">
            <el-switch :model-value="row.is_active" @change="toggleStatus(row)" active-text="上架中" inactive-text="已下架"
              inline-prompt style="--el-switch-off-color: #ff4d4f; --el-switch-on-color: #13ce66;" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template #default="{ row }">
            <el-button type="primary" link @click="openEditModal(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.page_size" :total="total"
          :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handlePageChange" />
      </div>
    </el-card>

    <!-- 商品编辑/新增弹窗 -->
    <el-dialog v-model="productModalVisible" :title="isEdit ? '编辑商品' : '新增商品'" width="800px" destroy-on-close>
      <el-form :model="productForm" label-width="100px">
        <el-form-item label="商品名称" required>
          <el-input v-model="productForm.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="商品描述">
          <el-input v-model="productForm.description" type="textarea" placeholder="请输入商品描述" :rows="3" />
        </el-form-item>
        <el-form-item label="商品价格" required>
          <el-input v-model.number="productForm.price" placeholder="请输入商品价格" type="number" />
        </el-form-item>
        <el-form-item label="原始价格">
          <el-input v-model.number="productForm.original_price" placeholder="请输入原始价格" type="number" />
        </el-form-item>
        <el-form-item label="库存数量" required>
          <el-input v-model.number="productForm.stock" placeholder="请输入库存数量" type="number" />
        </el-form-item>
        <el-form-item label="商品分类" required>
          <el-select v-model="productForm.category_id" placeholder="请选择分类">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="商品图片">
          <el-upload class="avatar-uploader" :action="uploadUrl" :show-file-list="false" :limit="1"
            :headers="uploadHeaders" :with-credentials="true" :before-upload="beforeUpload"
            :on-success="handleUploadSuccess" :on-error="handleUploadError">
            <div v-if="productForm.image" class="avatar-wrapper">
              <img :src="productForm.image" class="avatar" />
              <div class="avatar-overlay">
                <i class="el-icon-plus avatar-uploader-icon-overlay" />
                <span class="upload-tip">点击更换</span>
              </div>
            </div>
            <div v-else class="upload-placeholder">
              <i class="el-icon-plus avatar-uploader-icon" />
              <span class="upload-tip">点击上传</span>
            </div>
          </el-upload>
        </el-form-item>

        <!-- ===== 商品规格动态卡片区域 ===== -->
        <el-form-item label="商品规格">
          <div class="spec-section">
            <el-button type="primary" :icon="Plus" @click="addSpecCard" class="add-spec-btn">添加规格维度</el-button>

            <div v-if="specCards.length === 0" class="empty-spec-tip">
              <el-text type="info">暂无规格，点击上方按钮添加（如：颜色、尺码等）</el-text>
            </div>

            <div v-else class="spec-cards-container">
              <div v-for="(card, index) in specCards" :key="card._key" class="spec-card-wrapper">
                <el-card class="spec-card" shadow="hover">
                  <template #header>
                    <div class="spec-card-header">
                      <span>规格维度 {{ index + 1 }}</span>
                      <el-button type="danger" :icon="Delete" link size="small"
                        @click="removeSpecCard(index)">删除</el-button>
                    </div>
                  </template>

                  <el-form :model="card" label-width="90px" class="spec-form">
                    <!-- 规格名称（JSON格式：{中文名: 英文名/标识}） -->
                    <el-form-item label="规格名称" required>
                      <el-input v-model="card.nameInput" placeholder="如：颜色 或 颜色:color" @blur="parseSpecName(card)"
                        class="spec-name-input">
                        <template #append>
                          <el-tooltip content="格式：中文名 或 中文名:英文标识，如：颜色:color" placement="top">
                            <el-icon>
                              <QuestionFilled />
                            </el-icon>
                          </el-tooltip>
                        </template>
                      </el-input>
                    </el-form-item>

                    <!-- 规格选项列表 -->
                    <el-form-item label="规格选项" required>
                      <div class="spec-options">
                        <div v-for="(opt, optIndex) in card.options" :key="optIndex" class="option-row">
                          <el-input v-model="opt.label" placeholder="选项名（如：红色）" size="default" class="option-input" />
                          <span class="price-label">差价：</span>
                          <el-input v-model.number="opt.price_adjust" placeholder="0" size="default" type="number"
                            class="price-input">
                            <template #append>元</template>
                          </el-input>
                          <el-button type="danger" :icon="Minus" circle size="small"
                            @click="removeOption(card, optIndex)" :disabled="card.options.length <= 1" />
                        </div>
                        <el-button type="primary" :icon="Plus" link size="small" @click="addOption(card)"
                          class="add-option-btn">
                          + 添加选项
                        </el-button>
                      </div>
                    </el-form-item>
                  </el-form>
                </el-card>
              </div>
            </div>
          </div>
        </el-form-item>
        <!-- ===== 规格区域结束 ===== -->

        <el-form-item label="热门商品">
          <el-switch v-model="productForm.is_hot" />
        </el-form-item>
        <el-form-item label="新品推荐">
          <el-switch v-model="productForm.is_new" />
        </el-form-item>
        <el-form-item label="商品状态">
          <el-switch v-model="productForm.is_active" active-text="上架中" inactive-text="已下架" inline-prompt
            style="--el-switch-off-color: #ff4d4f; --el-switch-on-color: #13ce66;" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="productModalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="categoryModalVisible" title="分类管理" width="700px" destroy-on-close>
      <div class="category-header">
        <el-button type="primary" size="small" @click="openAddCategoryModal">+ 新增分类</el-button>
      </div>
      <el-table :data="categories" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="分类名称" />
        <el-table-column prop="icon" label="图标" width="100" />
        <el-table-column prop="sort_order" label="排序" width="100" />
        <el-table-column prop="is_active" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'danger'">{{ row.is_active ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="openEditCategoryModal(row)">编辑</el-button>
            <el-button type="danger" link size="small" @click="handleDeleteCategory(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="categoryFormModalVisible" :title="isEditCategory ? '编辑分类' : '新增分类'" width="400px"
      destroy-on-close>
      <el-form :model="categoryForm" label-width="100px">
        <el-form-item label="分类名称" required>
          <el-input v-model="categoryForm.name" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="图标" required>
          <el-input v-model="categoryForm.icon" placeholder="请输入图标" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input v-model.number="categoryForm.sort_order" type="number" placeholder="请输入排序" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="categoryForm.is_active" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="categoryFormModalVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveCategory">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

  <script setup lang="ts">
  import { ref, reactive, onMounted } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { Plus, Delete, Minus, QuestionFilled } from '@element-plus/icons-vue'
  import type { Category, Commodity, SpecOption, SpecCard, CommodityCreate, CommodityUpdate, CategoryCreate, CategoryUpdate } from '@/types'
  import { getCategories, createCategory, updateCategory, deleteCategory, getCommodities, createCommodity, updateCommodity, deleteCommodity } from '@/api/product'

  // ===== 原有数据 =====
  const searchForm = reactive({
    keyword: '',
    category_id: '' as number | ''
  })

  const categories = ref<Category[]>([])
  const productList = ref<Commodity[]>([])
  const total = ref(0)
  const loading = ref(false)

  const pagination = reactive({
    page: 1,
    page_size: 10
  })

  const productModalVisible = ref(false)
  const categoryModalVisible = ref(false)
  const categoryFormModalVisible = ref(false)
  const isEdit = ref(false)
  const isEditCategory = ref(false)
  const currentProduct = ref<Commodity | null>(null)
  const currentCategory = ref<Category | null>(null)

  const productForm = reactive<CommodityCreate & { id?: number; specs?: any[] }>({
    name: '',
    description: '',
    price: 0,
    original_price: undefined,
    image: '',
    category_id: 0,
    stock: 0,
    is_hot: false,
    is_new: false,
    is_active: true,
    sort_order: 0
  })

  // 图片上传相关
  const uploadUrl = import.meta.env.VITE_API_BASE_URL + '/upload'
  const uploadLoading = ref(false)

  const uploadHeaders = {
    'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
  }

  const categoryForm = reactive<CategoryCreate & { id?: number }>({
    name: '',
    icon: '',
    sort_order: 0,
    is_active: true
  })

  // ===== 规格卡片数据 =====
  const specCards = ref<SpecCard[]>([])
  let specKeyCounter = 0

  function getCategoryName(categoryId: number): string {
    const cat = categories.value.find(c => c.id === categoryId)
    return cat?.name || '未知'
  }

  // ===== 规格卡片操作 =====
  function addSpecCard() {
    specCards.value.push({
      _key: specKeyCounter++,
      nameInput: '',
      specName: {},
      options: [{ label: '', price_adjust: 0 }]
    })
  }

  function removeSpecCard(index: number) {
    specCards.value.splice(index, 1)
  }

  function addOption(card: SpecCard) {
    card.options.push({ label: '', price_adjust: 0 })
  }

  function removeOption(card: SpecCard, index: number) {
    if (card.options.length > 1) {
      card.options.splice(index, 1)
    }
  }

  // 解析规格名称输入
  // 支持格式："颜色" -> {"颜色": "颜色"}  或  "颜色:color" -> {"颜色": "color"}
  function parseSpecName(card: SpecCard) {
    const input = card.nameInput.trim()
    if (!input) {
      card.specName = {}
      return
    }

    if (input.includes(':')) {
      const parts = input.split(':').map(s => s.trim())
      const cn = parts[0] as string
      const en = parts[1] as string
      card.specName = { [cn]: en }
    } else {
      card.specName = { [input]: input }
    }
  }

  // 将规格卡片转换为后端需要的格式
  function buildSpecsPayload(): any[] {
    return specCards.value.map(card => {
      // 将选项数组序列化为字符串："红色:+10,蓝色:+0"
      const specContent = card.options
        .filter(opt => opt.label.trim())
        .map(opt => `${opt.label}:${opt.price_adjust >= 0 ? '+' + opt.price_adjust : opt.price_adjust}`)
        .join(',')

      return {
        spec_name: card.specName,
        spec_content: specContent
      }
    }).filter(item => Object.keys(item.spec_name).length > 0 && item.spec_content)
  }

  // 从后端数据还原规格卡片
  function parseSpecsToCards(specs: any[]) {
    specCards.value = []
    if (!specs || !Array.isArray(specs)) return

    specs.forEach((spec) => {
      const card: SpecCard = {
        _key: specKeyCounter++,
        nameInput: '',
        specName: spec.spec_name || {},
        options: []
      }

      // 还原nameInput
      if (spec.spec_name && typeof spec.spec_name === 'object') {
        const entries = Object.entries(spec.spec_name) as [string, string][]
        if (entries.length > 0 && entries[0]) {
          const entry = entries[0]
          const cn = entry[0]
          const en = entry[1]
          card.nameInput = cn === en ? cn : `${cn}:${en}`
        }
      }

      // 解析spec_content: "红色:+10,蓝色:+0"
      if (spec.spec_content) {
        const parts = spec.spec_content.split(',')
        card.options = parts.map((part: string) => {
          const [label, priceStr] = part.split(':')
          const price_adjust = parseFloat(priceStr?.replace('+', '') || '0')
          return { label: label?.trim() || '', price_adjust: isNaN(price_adjust) ? 0 : price_adjust }
        })
      }

      if (card.options.length === 0) {
        card.options.push({ label: '', price_adjust: 0 })
      }

      specCards.value.push(card)
    })
  }

  function resetSpecCards() {
    specCards.value = []
    specKeyCounter = 0
  }

  // ===== 图片上传 =====
  function beforeUpload(file: File) {
    const isImage = file.type.startsWith('image/')
    if (!isImage) {
      ElMessage.error('请选择图片文件')
      return false
    }
    const isLt2M = file.size / 1024 / 1024 < 2
    if (!isLt2M) {
      ElMessage.error('图片大小不能超过 2MB')
      return false
    }
    uploadLoading.value = true
    return true
  }

  function handleUploadSuccess(response: any) {
    uploadLoading.value = false
    if (response && response.url) {
      productForm.image = response.url
      ElMessage.success('图片上传成功')
    } else {
      ElMessage.error('图片上传失败')
    }
  }

  function handleUploadError(error: any, file: File, fileList: any[]) {
    uploadLoading.value = false
    console.error('图片上传错误:', error)
    if (error && error.response) {
      const status = error.response.status
      if (status === 401) {
        ElMessage.error('登录已过期，请重新登录')
      } else if (status === 403) {
        ElMessage.error('没有上传权限')
      } else if (status === 413) {
        ElMessage.error('文件过大')
      } else {
        const msg = error.response.data?.message || error.response.data?.detail || '上传失败'
        ElMessage.error(msg)
      }
    } else if (error && error.message) {
      ElMessage.error(error.message)
    } else {
      ElMessage.error('图片上传失败，请检查后端服务是否运行')
    }
  }

  // ===== API 调用 =====
  async function fetchCategories() {
    try {
      categories.value = await getCategories()
    } catch (error: any) {
      ElMessage.error(error.message || '获取分类失败')
    }
  }

  async function fetchProducts() {
    loading.value = true
    try {
      const res = await getCommodities({
        page: pagination.page,
        page_size: pagination.page_size,
        keyword: searchForm.keyword || undefined,
        category_id: searchForm.category_id || undefined
      })
      productList.value = res.commodities
      categories.value = res.categories
      total.value = res.commodities.length
    } catch (error: any) {
      ElMessage.error(error.message || '获取商品列表失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    fetchProducts()
  }

  function handleSizeChange(size: number) {
    pagination.page_size = size
    pagination.page = 1
    fetchProducts()
  }

  function handlePageChange(page: number) {
    pagination.page = page
    fetchProducts()
  }

  function openAddModal() {
    isEdit.value = false
    resetProductForm()
    resetSpecCards()
    productModalVisible.value = true
  }

  function openEditModal(product: Commodity) {
    isEdit.value = true
    currentProduct.value = product
    Object.assign(productForm, {
      name: product.name,
      description: product.description || '',
      price: product.price,
      original_price: product.original_price,
      image: product.image || '',
      category_id: product.category_id,
      stock: product.stock,
      is_hot: product.is_hot,
      is_new: product.is_new,
      is_active: product.is_active,
      sort_order: product.sort_order
    })

    // 加载商品规格
    if (product.specs) {
      parseSpecsToCards(product.specs)
    } else {
      resetSpecCards()
    }

    productModalVisible.value = true
  }

  function resetProductForm() {
    Object.assign(productForm, {
      name: '',
      description: '',
      price: 0,
      original_price: undefined,
      image: '',
      category_id: 0,
      stock: 0,
      is_hot: false,
      is_new: false,
      is_active: true,
      sort_order: 0
    })
    currentProduct.value = null
  }

  async function handleSave() {
    if (!productForm.name || productForm.price <= 0) {
      ElMessage.warning('请填写完整信息')
      return
    }

    // 验证规格数据
    for (const card of specCards.value) {
      if (!card.nameInput.trim()) {
        ElMessage.warning('请填写所有规格的名称')
        return
      }
      const validOptions = card.options.filter(opt => opt.label.trim())
      if (validOptions.length === 0) {
        ElMessage.warning(`规格 "${card.nameInput}" 至少需要有一个有效的选项`)
        return
      }
    }

    loading.value = true
    try {
      // 构建包含规格的提交数据
      const payload = {
        ...productForm,
        specs: buildSpecsPayload()
      }

      if (isEdit.value && currentProduct.value) {
        await updateCommodity(currentProduct.value.id, payload as CommodityUpdate)
        ElMessage.success('商品更新成功')
      } else {
        await createCommodity(payload)
        ElMessage.success('商品创建成功')
      }
      productModalVisible.value = false
      fetchProducts()
    } catch (error: any) {
      ElMessage.error(error.message || '保存商品失败')
    } finally {
      loading.value = false
    }
  }

  async function handleDelete(product: Commodity) {
    try {
      await ElMessageBox.confirm('确定要删除该商品吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await deleteCommodity(product.id)
      ElMessage.success('删除成功')
      fetchProducts()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '删除失败')
      }
    }
  }

  async function toggleStatus(product: Commodity) {
    const newStatus = !product.is_active
    try {
      await updateCommodity(product.id, { is_active: newStatus })
      product.is_active = newStatus
      ElMessage.success(`商品已${newStatus ? '上架' : '下架'}`)
    } catch (error: any) {
      ElMessage.error(error.message || '更新状态失败')
    }
  }

  function openCategoryModal() {
    categoryModalVisible.value = true
  }

  function openAddCategoryModal() {
    isEditCategory.value = false
    Object.assign(categoryForm, {
      name: '',
      icon: '',
      sort_order: 0,
      is_active: true
    })
    categoryFormModalVisible.value = true
  }

  function openEditCategoryModal(category: Category) {
    isEditCategory.value = true
    currentCategory.value = category
    Object.assign(categoryForm, {
      name: category.name,
      icon: category.icon,
      sort_order: category.sort_order,
      is_active: category.is_active
    })
    categoryFormModalVisible.value = true
  }

  async function handleSaveCategory() {
    if (!categoryForm.name || !categoryForm.icon) {
      ElMessage.warning('请填写完整信息')
      return
    }

    loading.value = true
    try {
      if (isEditCategory.value && currentCategory.value) {
        await updateCategory(currentCategory.value.id, categoryForm as CategoryUpdate)
        ElMessage.success('分类更新成功')
      } else {
        await createCategory(categoryForm)
        ElMessage.success('分类创建成功')
      }
      categoryFormModalVisible.value = false
      fetchCategories()
      fetchProducts()
    } catch (error: any) {
      ElMessage.error(error.message || '保存分类失败')
    } finally {
      loading.value = false
    }
  }

  async function handleDeleteCategory(category: Category) {
    try {
      await ElMessageBox.confirm('确定要删除该分类吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await deleteCategory(category.id)
      ElMessage.success('删除成功')
      fetchCategories()
      fetchProducts()
    } catch (error: any) {
      if (error !== 'cancel') {
        ElMessage.error(error.message || '删除失败')
      }
    }
  }

  onMounted(() => {
    fetchCategories()
    fetchProducts()
  })
</script>

  <style scoped>
  .product-manage {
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

  .category-select {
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

  .category-header {
    margin-bottom: 16px;
  }

  /* ===== 图片上传样式 ===== */
  .avatar-uploader {
    border: 1px dashed #d9d9d9;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: border-color 0.3s;
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .avatar-uploader:hover {
    border-color: #2563eb;
  }

  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    color: #8c8c8c;
  }

  .avatar-uploader-icon {
    font-size: 32px;
    margin-bottom: 8px;
  }

  .avatar-uploader-icon-overlay {
    font-size: 24px;
    color: #fff;
  }

  .upload-tip {
    font-size: 12px;
  }

  .avatar-wrapper {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .avatar {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .avatar-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s;
    cursor: pointer;
  }

  .avatar-wrapper:hover .avatar-overlay {
    opacity: 1;
  }

  .avatar-overlay .upload-tip {
    color: #fff;
    margin-top: 5px;
  }

  /* ===== 规格卡片样式 ===== */
  .spec-section {
    width: 100%;
  }

  .add-spec-btn {
    margin-bottom: 16px;
  }

  .empty-spec-tip {
    padding: 40px 0;
    text-align: center;
    background-color: #f5f7fa;
    border-radius: 4px;
    border: 1px dashed #dcdfe6;
  }

  .spec-cards-container {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .spec-card-wrapper {
    width: 100%;
  }

  .spec-card {
    width: 100%;
  }

  .spec-card :deep(.el-card__header) {
    padding: 12px 16px;
    background-color: #f5f7fa;
  }

  .spec-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
  }

  .spec-form {
    width: 100%;
  }

  .spec-form :deep(.el-form-item) {
    margin-bottom: 16px;
  }

  .spec-form :deep(.el-form-item__content) {
    width: 100%;
  }

  .spec-name-input {
    width: 100%;
  }

  .spec-options {
    width: 100%;
  }

  .option-row {
    display: flex;
    gap: 12px;
    align-items: center;
    margin-bottom: 12px;
  }

  .option-input {
    flex: 3;
  }

  .price-label {
    white-space: nowrap;
    color: #606266;
    font-size: 14px;
  }

  .price-input {
    flex: 2;
    min-width: 140px;
  }

  .price-input :deep(.el-input__wrapper) {
    width: 100%;
  }

  .add-option-btn {
    margin-top: 4px;
  }
</style>