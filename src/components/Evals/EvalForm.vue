<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {toast} from "@/store/toast";
import {mode} from "@/store/mode";
import {categorizeMetric, formatDate} from "@/store/utils";

const props = defineProps({
	isEdit: {
		type: Boolean,
		default: false
	},
	task: {
		type: Object,
		default: () => ({})
	},
	eval: {
		type: Object,
		default: () => ({})
	},
	visible: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close', 'saved']);

const name = ref('');
const description = ref('');
const promptModel = ref('')
const loading = ref(false);
const errors = ref({});
const datasets = ref([]);
const chosenDataset = ref(-1);
const selectedMetrics = ref([]);

const formTitle = computed(() => props.isEdit ? '编辑评估' : '新建评估');
const submitButtonText = computed(() => props.isEdit ? '保存更改' : '新建评估');

watch(() => props.visible, (newVal) => {
	if (newVal){
		if (mode.getMode() === 'Prompt') {
			// TODO: do something...
		}else{
			getDatasets();
		}
	}

	if (newVal && props.isEdit && props.eval) {
		name.value = props.eval.name || '';
		description.value = props.eval.description || '';
		chosenDataset.value = props.eval.dataset_id || -1;
	} else if (newVal) {
		resetForm();
	}
});

const resetForm = () => {
	name.value = '';
	description.value = '';
	errors.value = {};
};

const getDatasets = () => {
	let page = 1;
	let perPage = 100;
	let isFinished = false;
	let newDatasets = [];
	do{
		isFinished = ragApis.datasetApi.getDatasetList({page: page, per_page: perPage})
			.then((response) => {
				if (response && response.data) {
					if (response.data.items && response.data.items.length > 0) {
						newDatasets = newDatasets.concat(response.data.items);
						datasets.value = newDatasets;
					} else {
						toast.showToast('没有可用的数据集，请先创建数据集', 'warning');
						isFinished = true;
					}
					if (response.data.items.length < perPage) {
						isFinished = true;
					} else {
						page++;
					}
				} else {
					toast.showToast('获取数据集列表失败，请稍后重试', 'warning');
					isFinished = true;
				}
			})
			.catch((error) => {
				console.error('获取数据集列表失败:', error);
				toast.showToast('获取数据集列表失败，请稍后重试', 'warning');
				isFinished = true;
			});
	} while (!isFinished);
}

const handleChooseDataset = (datasetId) => {
	if (chosenDataset.value === datasetId) {
		chosenDataset.value = -1;
	} else {
		chosenDataset.value = datasetId;
	}
};

const validateForm = () => {
	errors.value = {};
	let isValid = true;

	if (!name.value.trim()) {
		errors.value.name = '请输入评估名称';
		isValid = false;
	}

	if (name.value.length > 50) {
		errors.value.name = '评估名称不能超过50个字符';
		isValid = false;
	}

	if (description.value.length > 200) {
		errors.value.desc = '评估描述不能超过200个字符';
		isValid = false;
	}

	if (props.isEdit){
		return isValid;
	}

	if (mode.getMode() === 'RAG' && chosenDataset.value === -1) {
		errors.value.dataset = '请选择数据集';
		isValid = false;
	}

	if (mode.getMode() === 'Prompt' && !promptModel.value) {
		errors.value.prompt = '请输入待评估的 Prompt';
		isValid = false;
	}

	return isValid;
};

const handleSubmit = async () => {
	if (!validateForm()) return;

	loading.value = true;
	try {
		const formData = {
			name: name.value.trim(),
		};

		if (description.value) {
			formData.description = description.value.trim();
		}

		if (mode.getMode() === 'RAG') {
			formData.status = 'active';
			formData.dataset_id = chosenDataset.value;
		}

		if (mode.getMode() === 'Prompt') {
			formData.prompt = promptModel.value;
			formData.task_id = props.task.id;
		}

		if (props.isEdit) {
			if (mode.getMode() === 'Prompt') {
				toast.showToast("该功能暂未开放", 'warning');
			} else {
				await ragApis.evaluationApi.updateEvaluation(props.eval.id, formData);
			}
		} else {
			if (mode.getMode() === 'Prompt') {
				await promptApis.evaluationApi.createEvaluation(formData)
			} else {
				await ragApis.evaluationApi.createEvaluation(props.task.id, formData);
			}
		}

		emit('saved');
		emit('close');
		resetForm();
		if (!props.isEdit) {
			toast.showToast('创建成功', 'success');
		} else {
			toast.showToast('更新评估成功', 'success');
		}
	} catch (error) {
		console.error('保存评估失败:', error);
		toast.showToast('评估操作失败，请稍后重试', 'warning');
	} finally {
		loading.value = false;
	}
};

const closeModal = () => {
	emit('close');
	resetForm();
};
</script>

<template>
	<DefaultModal
		:show="visible"
		width="550px"
		height="auto"
		@closeModal="closeModal"
	>
		<template #title>
			<div class="modal-title-container">
				<h2>{{ formTitle }}</h2>
				<button class="close-btn" @click="closeModal">
					<i class="fa-solid fa-xmark"></i>
				</button>
			</div>
		</template>

		<template #content>
			<div class="form-container">
				<form @submit.prevent="handleSubmit">
					<div class="form-group">
						<label for="name">评估名称 <span class="required">*</span></label>
						<input
							id="name"
							type="text"
							v-model="name"
							:class="{'input-error': errors.name}"
							placeholder="输入评估名称"
						/>
						<div class="error-message" v-if="errors.name">{{ errors.name }}</div>
					</div>

					<div class="form-group">
						<label for="description">评估描述</label>
						<textarea
							id="description"
							v-model="description"
							rows="4"
							:class="{'input-error': errors.desc}"
							placeholder="输入评估描述（可选）"
						></textarea>
						<div class="error-message" v-if="errors.desc">{{ errors.desc }}</div>
					</div>

					<div
						v-if="mode.getMode() === 'RAG'"
						class="form-group"
					>
						<label for="description">评估数据集 <span class="required">*</span></label>
						<div
							v-if="datasets.length !== 0"
							class="dataset-container"
						>
							<div class="dataset-list">
								<div
									v-for="dataset in datasets"
									:key="dataset.id"
									class="dataset-item"
									:class="{'selected': chosenDataset === dataset.id}"
									@click="handleChooseDataset(dataset.id)"
								>
									<span>{{ dataset.name }}</span>
									<span class="create-date">
										<i class="fa-solid fa-clock-four"></i>
										 {{ formatDate(dataset.created_at) }}
									</span>
								</div>
							</div>
						</div>
						<div class="error-message" v-if="errors.dataset">{{ errors.dataset }}</div>
					</div>

					<div
						v-if="!isEdit && mode.getMode() === 'Prompt'"
						class="form-group"
					>
						<label for="description">评估 Prompt <span class="required">*</span></label>
						<textarea
							v-model="promptModel"
							rows="4"
							:class="{'input-error': errors.prompt}"
							placeholder="输入待评估的 Prompt"
						></textarea>
						<div class="error-message" v-if="errors.prompt">{{ errors.prompt }}</div>
					</div>

					<div class="form-actions">
						<button type="button" class="cancel-btn" @click="closeModal">取消</button>
						<button type="submit" class="submit-btn" :disabled="loading">
							<span v-if="!loading">{{ submitButtonText }}</span>
							<i v-else class="fa-solid fa-spinner fa-spin"></i>
						</button>
					</div>
				</form>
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

.form-container {
	padding: 16px 0 24px;
}

.form-group {
	margin-bottom: 12px;
}

label {
	display: block;
	margin-bottom: 8px;
	color: var(--color-text);
	font-weight: 500;
}

input[type="text"],
textarea {
	width: 100%;
	padding: 12px 16px;
	border-radius: 12px;
	border: 1px solid var(--color-border);
	background-color: var(--color-background-secondary);
	color: var(--color-text);
	font-size: 14px;
	transition: border-color 0.2s, box-shadow 0.2s;
}

input[type="text"]:focus,
textarea:focus {
	border-color: var(--color-nju);
	box-shadow: 0 0 0 2px var(--color-border-hover-shadow);
	outline: none;
}

.input-error {
	border-color: #f44336 !important;
}

.error-message {
	color: #f44336;
	font-size: 14px;
	margin-top: 6px;
}

.required {
	color: #f44336;
}

.optional {
	color: var(--color-text-lighter);
	font-size: 14px;
	font-weight: normal;
}

.dataset-container{
	display: flex;
	flex-direction: column;
	border-radius: 12px;
	padding: 6px 0;
	background-color: var(--color-background-secondary);
	border: 1px solid var(--color-border);
	transition: border-color 0.2s, box-shadow 0.2s;
}

.dataset-list {
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 0 6px;
	background-color: transparent;
	transition: border-color 0.2s, box-shadow 0.2s;
}

.dataset-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 6px 16px;
	border-radius: 6px;
	background-color: var(--color-background-secondary);
	color: var(--color-text);
	cursor: pointer;
	transition: background-color 0.2s, color 0.2s;
}

.dataset-item:hover {
	background-color: var(--color-background-lighter);
	color: var(--color-text-secondary);
}

.dataset-item.selected {
	background-color: var(--color-nju);
	color: white;
}

.dataset-item.selected .create-date{
	color: white;
}

.create-date {
	color: var(--color-text-lighter);
	font-size: 13px;
}

.create-date i {
	margin-right: 4px;
}

.form-actions {
	display: flex;
	justify-content: flex-end;
	gap: 16px;
	margin-top: 24px;
}

.cancel-btn {
	background-color: transparent;
	color: var(--color-text-secondary);
	border: 1px solid var(--color-border);
	padding: 6px 20px;
	border-radius: 12px;
	cursor: pointer;
	font-size: 16px;
	transition: all 0.2s;
}

.cancel-btn:hover {
	background-color: var(--color-background-secondary);
	color: var(--color-text);
}

.submit-btn {
	background-color: var(--color-nju);
	color: white;
	border: none;
	padding: 6px 24px;
	border-radius: 12px;
	cursor: pointer;
	font-size: 16px;
	font-weight: 500;
	transition: background-color 0.2s;
	min-width: 120px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.submit-btn:hover {
	background-color: var(--color-nju-lighter);
}

.submit-btn:disabled {
	background-color: var(--color-background-lighter);
	cursor: not-allowed;
}
</style>