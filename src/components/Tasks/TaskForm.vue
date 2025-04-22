<script setup>

// byd 这俩后端逻辑差太多了，好不容易给缝合上了
// 以后后端真得好好做做中间层

import { ref, onMounted, computed, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {toast} from "@/store/toast";
import {mode} from "@/store/mode";
import {categorizeMetric} from "@/store/utils";
import LoaderComponent from "@/components/LoaderComponent.vue";

const props = defineProps({
	isEdit: {
		type: Boolean,
		default: false
	},
	task: {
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
const loading = ref(false);
const errors = ref({});
const availableMetrics = ref(null);
const selectedMetrics = ref([]);
const loadingPromptTypes = ref(false);
const loadingMetrics = ref(false);
const availablePromptTypes = ref(null);
const chosenPromptType = ref("");

const formTitle = computed(() => props.isEdit ? '编辑任务' : '新建任务');
const submitButtonText = computed(() => props.isEdit ? '保存更改' : '新建任务');

watch(() => props.visible, (newVal) => {
	if (newVal){
		getAvailablePromptTypes();
		getAvailableMetrics();
	}

	if (newVal && props.isEdit && props.task) {
		name.value = props.task.name || '';
		description.value = props.task.description || '';
		selectedMetrics.value = props.task.metrics ? Object.keys(props.task.metrics).map((key) => {
			return {
				name: key,
				metric: props.task.metrics[key]
			};
		}) : [];
		console.log('当前选中的指标:', props.task.metrics, selectedMetrics.value);
	} else if (newVal) {
		resetForm();
	}
});

const handleChoosePromptType = (promptType) => {
	if (chosenPromptType.value === promptType) {
		chosenPromptType.value = "";
		availableMetrics.value = null;
	} else {
		chosenPromptType.value = promptType;
		getAvailableMetrics();
	}
}

const getAvailablePromptTypes = async () => {
	if (mode.getMode() !== 'Prompt') return;
	// 获取可用的Prompt类型
	loadingPromptTypes.value = true;

	try {
		const response = await promptApis.metricApi.getPromptTypes();
		if (response && response.data && response.data.success) {
			availablePromptTypes.value = response.data.data;
		} else {
			toast.showToast('获取可用的Prompt类型失败', 'warning');
		}
	} catch (error) {
		console.error('获取可用的Prompt类型失败:', error);
		toast.showToast('获取可用的Prompt类型失败', 'warning');
	} finally {
		console.log('availablePromptTypes.value', availablePromptTypes.value);
		loadingPromptTypes.value = false;
	}
}

const getAvailableMetrics = async () => {
	if (mode.getMode() === 'Prompt') {
		if(chosenPromptType.value === "") return;
		loadingMetrics.value = true;

		try {
			const response = await promptApis.metricApi.getMetricsByType(chosenPromptType.value);
			if (response && response.data && response.data.success) {
				availableMetrics.value = response.data.data;
			} else {
				toast.showToast('获取可用指标失败', 'warning');
			}
		} catch (error) {
			console.error('获取可用指标失败:', error);
			toast.showToast('获取可用指标失败', 'warning');
		} finally {
			console.log('availableMetrics.value', availableMetrics.value);
			loadingMetrics.value = false;
		}
	} else {
		try {
			const response = await ragApis.metricApi.getAvailableMetrics();
			if (response && response.data) {
				// availableMetrics.value = response.data;
				const metrics = response.data.metrics;
				availableMetrics.value = categorizeMetric(metrics);
			} else {
				toast.showToast('获取可用指标失败', 'warning');
			}
		} catch (error) {
			console.error('获取可用指标失败:', error);
			toast.showToast('获取可用指标失败', 'warning');
		}
	}
}

const addMetric = (metric) => {
	if (!selectedMetrics.value.includes(metric)) {
		selectedMetrics.value.push(metric);
	}else{
		const index = selectedMetrics.value.indexOf(metric);
		if (index > -1) {
			selectedMetrics.value.splice(index, 1);
		}
	}
};

const resetForm = () => {
	name.value = '';
	description.value = '';
	errors.value = {};
	selectedMetrics.value = [];
	chosenPromptType.value = "";
};

const validateForm = () => {
	errors.value = {};
	let isValid = true;

	if (!name.value.trim()) {
		errors.value.name = '请输入数据集名称';
		isValid = false;
	}

	if (name.value.length > 50) {
		errors.value.name = '数据集名称不能超过50个字符';
		isValid = false;
	}

	if (description.value.length > 200) {
		errors.value.desc = '数据集描述不能超过200个字符';
		isValid = false;
	}

	if (props.isEdit){
		return isValid;
	}

	if (selectedMetrics.value.length === 0) {
		errors.value.metrics = '请选择至少一个评估指标';
		isValid = false;
	}

	if (mode.getMode() === 'Prompt' && chosenPromptType.value === "") {
		errors.value.promptType = '请选择一个Prompt类型';
		isValid = false;
	}

	if (mode.getMode() === 'Prompt' && selectedMetrics.value.length === 0) {
		errors.value.promptMetric = '请选择至少一个评估指标';
		isValid = false;
	}

	return isValid;
};

const handleSubmit = async () => {
	if (!validateForm()) return;

	loading.value = true;
	try {
		let formData = null
		if (mode.getMode() === 'Prompt') {
			formData = {
				name: name.value.trim(),
				description: description.value.trim() || '',
				status: 'active', // TODO: 修改为合适的 status
				prompt_type: (() => {
					let son = chosenPromptType.value;
					let father = "";
					if (availablePromptTypes.value) {
						Object.keys(availablePromptTypes.value).forEach((key) => {
							if (availablePromptTypes.value[key].includes(chosenPromptType.value)) {
								father = key;
							}
						});
					}
					return [father, son].join(',');
				})(),
				metric_ids: (() => {
					const metrics = [];
					selectedMetrics.value.forEach((metric) => {
						metrics.push(metric.id)
					});
					return metrics;
				})()
			}
		} else{
			formData = {
				name: name.value.trim(),
				description: description.value.trim() || '',
				status: 'active',
				metrics: (() => {
					const metrics = {};
					selectedMetrics.value.forEach((metric) => {
						metrics[metric.name] = metric.metric;
					});
					return metrics;
				})()
			};
		}

		if (props.isEdit) {
			if (mode.getMode() === 'Prompt') {
				await promptApis.taskApi.updateTask(props.task.id, formData);
			} else {
				await ragApis.taskApi.updateTask(props.task.id, formData);
			}
		} else {
			if (mode.getMode() === 'Prompt') {
				await promptApis.taskApi.createTask(formData);
			} else {
				await ragApis.taskApi.createTask(formData);
			}
		}

		emit('saved');
		emit('close');
		resetForm();
		if (!props.isEdit) {
			toast.showToast('任务创建成功', 'success');
		} else {
			toast.showToast('任务更新成功', 'success');
		}
	} catch (error) {
		console.error('保存任务失败:', error);
		toast.showToast('任务操作失败，请稍后重试', 'warning');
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
		:width="mode.getMode() === 'RAG' ? '550px' : '1000px'"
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
					<div class="form-content">
						<div class="form-left">
							<div class="form-group">
								<label for="name">任务名称 <span class="required">*</span></label>
								<input
									id="name"
									type="text"
									v-model="name"
									:class="{'input-error': errors.name}"
									placeholder="输入任务名称"
								/>
								<div class="error-message" v-if="errors.name">{{ errors.name }}</div>
							</div>

							<div class="form-group">
								<label for="description">任务描述</label>
								<textarea
									id="description"
									v-model="description"
									rows="4"
									:class="{'input-error': errors.name}"
									placeholder="输入任务描述（可选）"
								></textarea>
								<div class="error-message" v-if="errors.desc">{{ errors.desc }}</div>
							</div>

							<div
								v-if="!props.isEdit && mode.getMode() === 'RAG'"
								class="form-group"
							>
								<label for="description">评估指标 <span class="required">*</span></label>
								<div class="metric-container">
									<div
										v-for="category in availableMetrics"
										v-bind:key="category.name"
										class="metric-category-container"
									>
										<span>{{category.name}}</span>
										<div class="metric-item-container">
											<div
												v-for="metric in category.metrics"
												v-bind:key="metric.name"
												class="metric-item"
												@click="addMetric(metric)"
												:class="{'active': selectedMetrics.find(m => m.name === metric.name)}"
											>
												{{metric.metric.name}}
											</div>
										</div>
									</div>
								</div>
								<div class="error-message" v-if="errors.metrics">{{ errors.metrics }}</div>
							</div>

							<div
								v-if="!props.isEdit && mode.getMode() === 'Prompt'"
								class="form-group"
							>
								<label for="name">Prompt 类型 <span class="required">*</span></label>
								<div
									v-if="availablePromptTypes"
									class="prompt-type-container"
								>
									<div
										v-for="promptCategory in Object.keys(availablePromptTypes)"
										class="prompt-type-category-container"
										:key="promptCategory"
									>
										<span class="prompt-type-category-container title">{{promptCategory}}</span>
										<span
											v-for="promptItem in availablePromptTypes[promptCategory]"
											class="prompt-type-item-container"
											:class="{'active': chosenPromptType === promptItem}"
											:key="promptItem"
											@click="handleChoosePromptType(promptItem)"
										>
											{{promptItem}}
										</span>
									</div>
								</div>
								<div class="error-message" v-if="errors.promptType">{{ errors.promptType }}</div>
							</div>
						</div>
						<div
							v-if="!props.isEdit && mode.getMode() === 'Prompt'"
							class="form-right"
						>
							<div class="form-group" style="flex: 1;">
								<label for="name">评估指标 <span class="required">*</span></label>
								<div class="prompt-metric-container">
									<div
										v-if="!chosenPromptType"
										class="prompt-empty-metric"
									>
										<i class="fa-solid fa-circle-exclamation"></i>
										<h3>尚未选择 Prompt 类型</h3>
										<span>请先选择一个 Prompt 类型</span>
										<span>可用的评估指标会出现在这里</span>
									</div>
									<LoaderComponent
										v-else-if="loadingMetrics"
										class="prompt-empty-metric"
									>
										加载评估指标...
									</LoaderComponent>
									<div
										v-else-if="!availableMetrics || availableMetrics.length === 0"
										class="prompt-empty-metric"
									>
										<i class="fa-solid fa-question-circle"></i>
										<h3>暂无相应的评估指标</h3>
										<span>你可以自行创建这类指标</span>
									</div>
									<div
										v-else
										class="prompt-metric-item-container"
									>
										<div
											v-for="metric in availableMetrics"
											v-bind:key="metric.id"
											class="prompt-metric-item"
											@click="addMetric(metric)"
											:class="{'active': selectedMetrics.find(m => m.name === metric.name)}"
										>
											<span>{{metric.name}}</span>
											<span>{{metric.is_system_preset ? '系统预置' : '用户自定义'}}</span>
										</div>
									</div>
								</div>
								<div class="error-message" v-if="errors.promptMetric">{{ errors.promptMetric }}</div>
							</div>
						</div>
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

.form-content {
	display: flex;
	flex-direction: row;
	gap: 16px;
	width: 100%;
}

.form-left {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 16px;
	max-width: 100%;
}

.form-right {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.form-group {
	margin-bottom: 12px;
	display: flex;
	flex-direction: column;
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

.metric-container{
	display: flex;
	flex-direction: column;
	border-radius: 12px;
	padding: 6px 0;
	background-color: var(--color-background-secondary);
	border: 1px solid var(--color-border);
	transition: border-color 0.2s, box-shadow 0.2s;
}

.metric-category-container{
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8px;
	padding: 6px 16px;
	background-color: transparent;
	transition: border-color 0.2s, box-shadow 0.2s;
}

.metric-category-container:last-child{
	border-bottom: none;
}

.metric-category-container span{
	font-size: 14px;
	font-weight: 500;
	color: var(--color-text);
	white-space: nowrap;
	padding-right: 1rem;
}

.metric-item-container{
	display: flex;
	gap: 8px;
	background-color: transparent;
	overflow-y: scroll;
	scrollbar-width: none;
}

.metric-item-container::-webkit-scrollbar {
	display: none;
}

.metric-item{
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 4px 12px;
	border-radius: 16px;
	background-color: var(--color-background-secondary);
	border: 1px solid var(--color-border);
	cursor: pointer;
	white-space: nowrap;
	color: var(--color-text);
	font-size: 13px;
	transition: all 0.2s;
}

.metric-item:hover {
	background-color: var(--color-background-lighter);
}

.metric-item.active {
	background-color: var(--color-nju);
	color: white;
	border: 1px solid var(--color-nju);
}

.prompt-type-container{
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 12px 6px;
	background-color: var(--color-background-secondary);
	border-radius: 12px;
	border: 1px solid var(--color-border);
	transition: border-color 0.2s, box-shadow 0.2s;
}

.prompt-type-category-container{
	display: flex;
	flex-direction: row;
	align-items: center;

	gap: 8px;
	padding: 0 6px;
	background-color: transparent;
	transition: border-color 0.2s, box-shadow 0.2s;
}

.prompt-type-category-container.title{
	font-weight: bold;
	color: var(--color-text);
}

.prompt-type-item-container{
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16px;
	border: 1px solid var(--color-background);
	background-color: var(--color-background);
	color: var(--color-text-secondary);
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
	font-weight: bold;
	padding: 2px 10px;
}

.prompt-type-item-container:hover {
	background-color: var(--color-background-lighter);
	border: 1px solid var(--color-background-lighter);
}

.prompt-type-item-container.active{
	background-color: var(--color-nju);
	color: white;
	border: 1px solid var(--color-nju);
}

.prompt-metric-container{
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 8px;
	padding: 12px;
	background-color: var(--color-background-secondary);
	border-radius: 12px;
	border: 1px solid var(--color-border);
	transition: border-color 0.2s, box-shadow 0.2s;
	min-height: calc(100% - 30px);
}

.prompt-empty-metric{
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	margin: auto;
	text-align: center;
	background-color: transparent;
	border-radius: 12px;
}

.prompt-empty-metric i{
	display: flex;
	align-items: center;
	justify-content: center;
	width: 80px;
	height: 80px;
	border-radius: 50%;
	background-color: var(--color-background-lighter);
	margin-bottom: 24px;
	font-size: 36px;
	color: var(--color-text-secondary);
}

.prompt-empty-metric h3 {
	font-size: 18px;
	font-weight: 600;
	margin: 0 0 8px 0;
	color: var(--color-text);
}

.prompt-empty-metric span{
	font-size: 13px;
	color: var(--color-text-secondary);
	max-width: 300px;
	line-height: 1.8rem;
}

.prompt-metric-item-container{
	display: flex;
	flex-direction: column;
	transition: border-color 0.2s, box-shadow 0.2s;
	max-height: 100%;
	overflow-y: auto;
}

.prompt-metric-item{
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 8px 16px;
	border-radius: 6px;
	border: none;
	background-color: var(--color-background);
	color: var(--color-text);
	cursor: pointer;
	transition: background-color 0.2s, color 0.2s;
}

.prompt-metric-item span:first-child{
	font-size: 14px;
	font-weight: 500;
	color: var(--color-text);
}

.prompt-metric-item span:last-child{
	font-size: 12px;
	color: var(--color-text-secondary);
}

.prompt-metric-item.active{
	background-color: var(--color-nju);
	color: white;
}

.prompt-metric-item:hover {
	background-color: var(--color-background-lighter);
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