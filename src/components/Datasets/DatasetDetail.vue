<script setup>
import {ref, onMounted, watch} from 'vue';
import ragApis from '@/apis/ragApis';
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {parseFileType} from "@/store/utils";
import {toast} from "@/store/toast";

const props = defineProps({
	datasetId: {
		type: [Number, String],
		default: null
	},
	visible: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close']);

const dataset = ref(null);
const loading = ref(false);
const error = ref(null);

watch(() => [props.visible, props.datasetId], async ([newVisible, newId]) => {
	if (newVisible && newId) {
		await fetchDatasetDetail(newId);
	}
});

const fetchDatasetDetail = async (id) => {
	loading.value = true;
	error.value = null;

	try {
		const response = await ragApis.datasetApi.getDatasetDetail(id);
		dataset.value = response.data;
	} catch (err) {
		console.error('获取数据集详情失败:', err);
		error.value = '无法加载数据集详情，请稍后重试';
		toast.showToast('无法加载数据集详情，请稍后重试', 'warning');
	} finally {
		loading.value = false;
	}
};

const formatDate = (dateString) => {
	if (!dateString) return '未知时间';
	const date = new Date(dateString);
	return date.toLocaleString();
};

const closeModal = () => {
	emit('close');
};
</script>

<template>
	<DefaultModal
		:show="visible"
		width="650px"
		height="auto"
		@closeModal="closeModal"
	>
		<template #title>
			<div class="modal-title-container">
				<h2>数据集详情</h2>
				<button class="close-btn" @click="closeModal">
					<i class="fa-solid fa-xmark"></i>
				</button>
			</div>
		</template>

		<template #content>
			<div class="detail-container">
				<div v-if="loading" class="loading-state">
					<div class="loader"></div>
					<span>加载数据集详情...</span>
				</div>

				<div v-else-if="error" class="error-state">
					<i class="fa-solid fa-circle-exclamation"></i>
					<p>{{ error }}</p>
					<button class="retry-btn" @click="fetchDatasetDetail(datasetId)">
						<i class="fa-solid fa-arrows-rotate"></i>
						重试
					</button>
				</div>

				<div v-else-if="dataset" class="dataset-details">
					<div class="detail-header">
						<div class="dataset-name">{{ dataset.name }}</div>
						<div class="dataset-id">ID: {{ dataset.id }}</div>
					</div>

					<div class="detail-section">
						<div class="section-label">基本信息</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-file-alt"></i>
                文件名称
              </span>
							<span class="item-value">{{ dataset.file_name || '未知' }}</span>
						</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-calendar-alt"></i>
                创建时间
              </span>
							<span class="item-value">{{ formatDate(dataset.created_at) }}</span>
						</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-calendar-check"></i>
                更新时间
              </span>
							<span class="item-value">{{ formatDate(dataset.updated_at) }}</span>
						</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-file-code"></i>
                文件格式
              </span>
							<span class="item-value">{{ parseFileType(dataset.format) }}</span>
						</div>

						<div class="detail-item" v-if="dataset.file_size">
              <span class="item-label">
                <i class="fa-solid fa-database"></i>
                文件大小
              </span>
							<span class="item-value">{{ Math.round(dataset.file_size / 1024) }} KB</span>
						</div>
					</div>

					<div class="detail-section" v-if="dataset.description">
						<div class="section-label">描述</div>
						<div class="description-content">{{ dataset.description }}</div>
					</div>

					<div class="detail-section" v-if="dataset.cloud_storage_url">
						<div class="section-label">云存储信息</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-cloud"></i>
                存储ID
              </span>
							<span class="item-value">{{ dataset.cloud_storage_id || '未知' }}</span>
						</div>

						<div class="detail-item">
              <span class="item-label">
                <i class="fa-solid fa-link"></i>
                存储URL
              </span>
							<span class="item-value url-value">{{ dataset.cloud_storage_url }}</span>
						</div>
					</div>
				</div>
			</div>
		</template>
	</DefaultModal>
</template>

<style scoped>
.modal-title-container {
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
}

.modal-title-container h2 {
	margin: 0;
	font-size: 20px;
	font-weight: 600;
	color: var(--color-text);
}

.close-btn {
	background: transparent;
	border: none;
	color: var(--color-text);
	cursor: pointer;
	font-size: 20px;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 36px;
	height: 36px;
	border-radius: 50%;
	transition: background-color 0.2s;
}

.close-btn:hover {
	background-color: rgba(255, 255, 255, 0.2);
}

.detail-container {
	padding: 16px 0;
	max-height: 60vh;
	overflow-y: auto;
}

.loading-state, .error-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 40px 0;
	color: var(--color-text-secondary);
	gap: 16px;
}

.loader {
	width: 40px;
	height: 40px;
	border: 4px solid var(--color-background-lighter);
	border-radius: 50%;
	border-top: 4px solid var(--color-nju);
	animation: spin 1s linear infinite;
}

@keyframes spin {
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
	}
}

.error-state i {
	font-size: 48px;
	color: #f44336;
}

.retry-btn {
	display: flex;
	align-items: center;
	gap: 8px;
	background-color: var(--color-background-secondary);
	color: var(--color-text);
	border: 1px solid var(--color-border);
	padding: 10px 20px;
	border-radius: 8px;
	cursor: pointer;
	transition: all 0.2s;
}

.retry-btn:hover {
	background-color: var(--color-background-lighter);
}

.dataset-details {
	display: flex;
	flex-direction: column;
	gap: 24px;
}

.detail-header {
	display: flex;
	flex-direction: column;
	gap: 4px;
	margin: 0 12px;
	padding-left: 12px;
	border-left: 4px solid var(--color-nju);
}

.dataset-name {
	font-size: 24px;
	font-weight: 600;
	color: var(--color-text);
}

.dataset-id {
	font-size: 14px;
	color: var(--color-text-secondary);
}

.detail-section {
	background-color: var(--color-background-secondary);
	border-radius: 12px;
	padding: 20px;
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.section-label {
	font-size: 16px;
	font-weight: 600;
	color: var(--color-nju-light);
	border-bottom: 1px solid var(--color-background-lighter);
	padding-bottom: 8px;
	margin-bottom: 4px;
}

.detail-item {
	display: flex;
	align-items: flex-start;
	gap: 12px;
	font-size: 14px;
}

.item-label {
	min-width: 100px;
	color: var(--color-text-secondary);
	display: flex;
	align-items: center;
	gap: 8px;
}

.item-value {
	color: var(--color-text);
	flex: 1;
	word-break: break-word;
}

.url-value {
	color: var(--color-nju-lighter);
	text-decoration: underline;
	cursor: pointer;
}

.description-content {
	color: var(--color-text);
	line-height: 1.6;
	white-space: pre-line;
	font-size: 14px;
}
</style>