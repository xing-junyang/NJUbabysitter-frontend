<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {toast} from "@/store/toast";
import {mode} from "@/store/mode";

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

const formTitle = computed(() => props.isEdit ? '编辑任务' : '新建任务');
const submitButtonText = computed(() => props.isEdit ? '保存更改' : '新建任务');

watch(() => props.visible, (newVal) => {
	if (newVal && props.isEdit && props.task) {
		name.value = props.task.name || '';
		description.value = props.task.description || '';
	} else if (newVal) {
		resetForm();
	}
});

const resetForm = () => {
	name.value = '';
	description.value = '';
	errors.value = {};
};

const validateForm = () => {
	errors.value = {};
	let isValid = true;

	if (!name.value.trim()) {
		errors.value.name = '请输入数据集名称';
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
			description: description.value.trim() || '',
			status: 'active'
		};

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
		console.error('保存数据集失败:', error);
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
							placeholder="输入任务描述（可选）"
						></textarea>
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
	margin-bottom: 24px;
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

.form-actions {
	display: flex;
	justify-content: flex-end;
	gap: 16px;
	margin-top: 32px;
}

.cancel-btn {
	background-color: transparent;
	color: var(--color-text-secondary);
	border: 1px solid var(--color-border);
	padding: 10px 20px;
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
	padding: 10px 24px;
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