<script setup>
import { ref, onMounted, computed } from 'vue';
import ragApis from '@/apis/ragApis';
import DatasetTable from '@/components/Datasets/DatasetTable.vue';
import DatasetForm from '@/components/Datasets/DatasetForm.vue';
import DatasetDetail from '@/components/Datasets/DatasetDetail.vue';
import PaginationComponent from '@/components/PaginationComponent.vue';

// 状态变量
const datasets = ref([]);
const totalItems = ref(0);
const totalPages = ref(1);
const currentPage = ref(1);
const perPage = ref(10);
const loading = ref(true);
const searchQuery = ref('');
const showUploadForm = ref(false);
const showEditForm = ref(false);
const showDetailModal = ref(false);
const selectedDataset = ref(null);
const selectedDatasetId = ref(null);
const errorMessage = ref('');

// 计算属性
const filteredDatasets = computed(() => {
	if (!searchQuery.value) return datasets.value;

	const query = searchQuery.value.toLowerCase();
	return datasets.value.filter(dataset =>
		dataset.name.toLowerCase().includes(query) ||
		(dataset.description && dataset.description.toLowerCase().includes(query))
	);
});

// 生命周期钩子
onMounted(() => {
	fetchDatasets();
});

// 方法
const fetchDatasets = async () => {
	loading.value = true;
	errorMessage.value = '';

	try {
		const response = await ragApis.datasetApi.getDatasetList({
			page: currentPage.value,
			per_page: perPage.value
		});

		datasets.value = response.data.items || response.data.datasets || [];
		totalItems.value = response.data.total || datasets.value.length;
		totalPages.value = response.data.total_pages || Math.ceil(totalItems.value / perPage.value);

		if (datasets.value.length === 0 && currentPage.value > 1 && totalPages.value > 0) {
			currentPage.value = totalPages.value;
			await fetchDatasets();
		}
	} catch (error) {
		console.error('获取数据集列表失败:', error);
		errorMessage.value = '无法加载数据集列表，请稍后重试';
	} finally {
		loading.value = false;
	}
};

const handlePageChange = (page) => {
	currentPage.value = page;
	fetchDatasets();
};

const handleSearch = () => {
	// 如果使用后端搜索，可以在这里调用fetchDatasets
	// 目前使用前端过滤
};

const clearSearch = () => {
	searchQuery.value = '';
};

const openUploadForm = () => {
	showUploadForm.value = true;
};

const openEditForm = (dataset) => {
	selectedDataset.value = {...dataset};
	showEditForm.value = true;
};

const openDetailModal = (dataset) => {
	selectedDatasetId.value = dataset.id;
	showDetailModal.value = true;
};

const refreshDatasets = () => {
	fetchDatasets();
};
</script>

<template>
	<div class="dataset-container">
		<!-- 头部区域 -->
		<div class="header-section">
			<div class="title-section">
				<h1>数据集管理</h1>
				<p class="subtitle">上传、管理和组织您的测试数据集</p>
			</div>

			<!-- 搜索和上传按钮 -->
			<div class="actions-section">
				<div class="search-bar">
					<i class="fa-solid fa-search search-icon"></i>
					<input
						type="text"
						v-model="searchQuery"
						placeholder="搜索数据集..."
						@input="handleSearch"
					/>
					<button v-if="searchQuery" class="clear-search" @click="clearSearch">
						<i class="fa-solid fa-times"></i>
					</button>
				</div>

				<button class="upload-btn" @click="openUploadForm">
					<i class="fa-solid fa-upload"></i>
					上传数据集
				</button>
			</div>
		</div>

		<!-- 错误消息 -->
		<div v-if="errorMessage" class="error-message-container">
			<i class="fa-solid fa-exclamation-circle"></i>
			<span>{{ errorMessage }}</span>
			<button class="retry-btn" @click="fetchDatasets">
				<i class="fa-solid fa-rotate"></i>
				重试
			</button>
		</div>

		<!-- 数据集表格 -->
		<div class="table-container">
			<DatasetTable
				:datasets="filteredDatasets"
				:loading="loading"
				@refresh="refreshDatasets"
				@edit="openEditForm"
				@view="openDetailModal"
			>
				<template #empty>
					<div v-if="!loading && datasets.length === 0 && !errorMessage" class="empty-state">
						<div class="empty-icon">
							<i class="fa-solid fa-database"></i>
						</div>
						<h3>暂无数据集</h3>
						<p>您还没有上传任何数据集，请点击"上传数据集"按钮添加您的第一个数据集。</p>
						<button class="upload-btn" @click="openUploadForm">
							<i class="fa-solid fa-upload"></i>
							上传数据集
						</button>
					</div>
					<div v-else class="empty-state">
						<div class="empty-icon">
							<i class="fa-solid fa-database"></i>
						</div>
						<h3>暂无相关数据集</h3>
						<p>您还没有相关的数据集，请点击"上传数据集"按钮自行添加您的数据集。</p>
						<button class="upload-btn" @click="openUploadForm">
							<i class="fa-solid fa-upload"></i>
							上传数据集
						</button>
					</div>
				</template>
			</DatasetTable>
		</div>

		<!-- 分页控件 -->
		<PaginationComponent
			v-if="searchQuery === ''"
			:current-page="currentPage"
			:total-pages="totalPages"
			@page-change="handlePageChange"
		/>

		<!-- 弹窗组件 -->
		<DatasetForm
			:visible="showUploadForm"
			:is-edit="false"
			@close="showUploadForm = false"
			@saved="refreshDatasets"
		/>

		<DatasetForm
			:visible="showEditForm"
			:is-edit="true"
			:dataset="selectedDataset"
			@close="showEditForm = false"
			@saved="refreshDatasets"
		/>

		<DatasetDetail
			:visible="showDetailModal"
			:dataset-id="selectedDatasetId"
			@close="showDetailModal = false"
		/>
	</div>
</template>

<style scoped>
.dataset-container {
	display: flex;
	flex-direction: column;
	width: 100%;
	height: 100%;
	padding: 24px 40px;
	background-color: var(--color-background);
	color: var(--color-text);
	overflow: scroll;
}

.header-section {
	display: flex;
	flex-direction: column;
	gap: 24px;
	margin-bottom: 24px;
}

.title-section {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.title-section h1 {
	font-size: 28px;
	font-weight: 600;
	color: var(--color-text);
	margin: 0;
	text-align: left;
}

.subtitle {
	font-size: 16px;
	color: var(--color-text-secondary);
	margin: 0;
}

.actions-section {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	justify-content: space-between;
	align-items: center;
}

.search-bar {
	position: relative;
	flex: 1;
	max-width: 400px;
}

.search-icon {
	position: absolute;
	left: 12px;
	top: 50%;
	transform: translateY(-50%);
	color: var(--color-text-lighter);
	font-size: 14px;
}

.search-bar input {
	width: 100%;
	padding: 11px 16px 11px 40px;
	border-radius: 16px;
	border: 1px solid var(--color-border);
	background-color: var(--color-background-secondary);
	color: var(--color-text);
	font-size: 15px;
	transition: all 0.2s ease;
}

.search-bar input:focus {
	border-color: var(--color-nju);
	box-shadow: 0 0 0 2px var(--color-border-hover-shadow);
	outline: none;
}

.clear-search {
	position: absolute;
	right: 12px;
	top: 50%;
	transform: translateY(-50%);
	background: none;
	border: none;
	color: var(--color-text-lighter);
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 20px;
	height: 20px;
	border-radius: 50%;
}

.clear-search:hover {
	color: var(--color-text);
	background-color: var(--color-background-lighter);
}

.upload-btn {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 10px 20px;
	background-color: var(--color-nju);
	color: white;
	border: none;
	border-radius: 12px;
	font-size: 15px;
	font-weight: 500;
	cursor: pointer;
	transition: background-color 0.2s ease;
}

.upload-btn:hover {
	background-color: var(--color-nju-lighter);
}

.table-container {
	width: 100%;
	flex: 1;
	margin-bottom: 16px;
}

.error-message-container {
	display: flex;
	align-items: center;
	padding: 12px 16px;
	background-color: rgba(244, 67, 54, 0.1);
	border-left: 4px solid #f44336;
	border-radius: 8px 16px 16px 8px;
	margin-bottom: 16px;
	color: #f44336;
	gap: 12px;
	font-size: 14px;
}

.retry-btn {
	margin-left: auto;
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 6px 12px;
	background: transparent;
	border: 1px solid #f44336;
	color: #f44336;
	border-radius: 8px;
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 12px;
}

.retry-btn:hover {
	background-color: rgba(244, 67, 54, 0.1);
}

.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 60px 24px;
	text-align: center;
	background-color: transparent;
	border-radius: 12px;
}

.empty-icon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 80px;
	height: 80px;
	border-radius: 50%;
	background-color: var(--color-background-lighter);
	margin-bottom: 24px;
}

.empty-icon i {
	font-size: 36px;
	color: var(--color-text-secondary);
}

.empty-state h3 {
	font-size: 20px;
	font-weight: 600;
	margin: 0 0 8px 0;
	color: var(--color-text);
}

.empty-state p {
	font-size: 16px;
	color: var(--color-text-secondary);
	margin: 0 0 24px 0;
	max-width: 400px;
}

@media (min-width: 768px) {
	.header-section {
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.actions-section {
		justify-content: flex-end;
	}
}
</style>