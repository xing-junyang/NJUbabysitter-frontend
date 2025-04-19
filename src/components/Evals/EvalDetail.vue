<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {toast} from "@/store/toast";
import {mode} from "@/store/mode";
import {formatDate, parseFileType} from "@/store/utils";
import LoaderComponent from "@/components/LoaderComponent.vue";

const props = defineProps({
	eval: {
		type: Object,
		default: () => ({})
	},
	visible: {
		type: Boolean,
		default: false
	}
});
const emit = defineEmits(['close']);

const evalDetail = ref({});
const loading = ref(false);

watch(() => props.visible, (newVal) => {
	//TODO: do something...
	if(newVal) {
		getEvalResults(props.eval.id);
	}
})

const getEvalResults = async (evalId) => {
	loading.value = true;
	try {
		if (mode.getMode() === 'RAG'){
			const response = await ragApis.evaluationApi.getEvaluationResults(evalId);
			evalDetail.value = response.data;
		}else{
			//TODO: do something
		}
	} catch (error) {
		console.error('获取评估结果失败:', error);
		toast.showToast('获取评估结果失败，请稍后重试', 'warning');
	} finally {
		console.log('evalDetail.value', evalDetail.value);
		loading.value = false;
	}
};

const closeModal = () => {
	emit('close');
}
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
				<h2>评估结果详情</h2>
				<button class="close-btn" @click="closeModal">
					<i class="fa-solid fa-xmark"></i>
				</button>
			</div>
		</template>

		<template #content>
			<div class="detail-container">
				<LoaderComponent v-if="loading">
					加载评估结果...
				</LoaderComponent>

				<div v-else-if="evalDetail" class="eval-details">
					<div class="detail-header">
						<div class="eval-name">{{ evalDetail.evaluation.name }}</div>
						<div class="eval-id">ID: {{ evalDetail.evaluation.id }}</div>
					</div>

					<div class="detail-section">
						<div class="section-label">基本信息</div>

						<div class="detail-item">
							<span class="item-label">
								<i class="fa-solid fa-calendar-days"></i>
								创建时间
							</span>
							<span class="item-value">{{formatDate(evalDetail.evaluation.created_at)}}</span>
						</div>

						<div class="detail-item">
							<span class="item-label">
								<i class="fa-solid fa-check-circle"></i>
								评估状态
							</span>
							<span class="item-value">{{evalDetail.evaluation.status}}</span>
						</div>

						<div class="detail-item">
							<span class="item-label">
								<i class="fa-solid fa-file-alt"></i>
								评估指标数量
							</span>
							<span class="item-value">{{evalDetail.results.length === 0 ? '暂未评估' : evalDetail.results.length }}</span>
						</div>
					</div>

					<div class="detail-section" v-if="evalDetail.evaluation.description">
						<div class="section-label">描述</div>
						<div class="description-content">{{ evalDetail.evaluation.description }}</div>
					</div>

					<div class="detail-section">
						<div class="section-label">评估结果</div>
						<div class="eval-result-container">
							<div
								v-if="evalDetail.results.length === 0"
								class="eval-empty-result"
							>
								暂无评估结果
							</div>
							<div v-else>
								<table class="eval-result-table">
									<thead>
										<tr>
											<th>指标名称</th>
											<th>指标值</th>
										</tr>
									</thead>
									<tbody>
										<tr v-for="(result, index) in evalDetail.results" :key="index">
											<td>{{ result.metric_name }}</td>
											<td>{{ result.metric_value }}</td>
										</tr>
										<tr>
											<td>平均值</td>
											<td>
												{{ (evalDetail.results.reduce((acc, result) => acc + parseFloat(result.metric_value), 0) / evalDetail.results.length).toFixed(3) }}
											</td>
										</tr>
									</tbody>
								</table>
							</div>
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

.eval-details {
	display: flex;
	flex-direction: column;
}

.detail-header {
	display: flex;
	flex-direction: column;
	gap: 4px;
	margin: 0 12px;
	padding-left: 12px;
	border-left: 4px solid var(--color-nju);
}

.eval-name {
	font-size: 24px;
	font-weight: 600;
	color: var(--color-text);
}

.eval-id {
	font-size: 14px;
	color: var(--color-text-secondary);
}

.detail-section {
	background-color: var(--color-background-secondary);
	border-radius: 12px;
	padding: 20px 20px 0;
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.detail-section:last-child{
	padding-bottom: 20px;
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

.description-content {
	color: var(--color-text);
	line-height: 1.6;
	white-space: pre-line;
	font-size: 14px;
}

.eval-result-container{

}

.eval-empty-result {
	display: flex;
	justify-content: center;
	align-items: center;
	height: 100px;
	font-size: 16px;
	color: var(--color-text-secondary);
}

.eval-result-table {
	width: 100%;
	border-collapse: collapse;
}

.eval-result-table th, .eval-result-table td {
	padding: 6px;
	text-align: left;
	border-bottom: 1px solid var(--color-background-lighter);
}

.eval-result-table th {
	background-color: var(--color-background-lighter);
	color: var(--color-text-secondary);
	font-weight: 600;
	letter-spacing: 0.5px;
	font-size: 14px;
}

.eval-result-table tr {
	color: var(--color-text);
}

.eval-result-table td {
	background-color: var(--color-background);
	border: 1px solid var(--color-background-lighter);
	font-size: 14px;
}

.eval-result-table td:last-child{
	text-align: right;
}

.eval-result-table td:hover {
	background-color: var(--color-background-secondary);
}
</style>