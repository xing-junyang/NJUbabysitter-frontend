<script setup>
import { ref, onMounted, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import {toast} from "@/store/toast";
import LoaderComponent from "@/components/LoaderComponent.vue";
import dataset from "@/apis/rag/dataset";
import {mode} from "@/store/mode";

const props = defineProps({
	evals: {
		type: Array,
		required: true
	},
	loading: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['refresh', 'edit', 'view', 'no-loading-refresh']);

const datasets = ref({});
const evaluations = ref([]);

onMounted(() => {
	refresh()
});

watch(() => props.evals, (newVal) => {
	if (newVal && newVal.length > 0) {
		refresh()
	}
}, { immediate: true });

const refresh = () => {
	getDatasets();
	if (Array.isArray(props.evals) && props.evals.length > 0) {
		evaluations.value = [];
		for (const evaluation of props.evals) {
			evaluations.value.push(evaluation);
		}
	} else {
		evaluations.value = [];
	}
	sortEvals();
}

const handleEdit = (evaluation) => {
	emit('edit', evaluation);
};

const handleView = (evaluation) => {
	if (evaluation.status === '等待中') {
		toast.showToast('评估任务运行结束后才可查看结果', 'warning');
		return;
	}
	emit('view', evaluation);
};

const handleDelete = async (evalId) => {
	try {
		if (confirm('确定要删除此评估吗？此操作不可撤销。')) {
			await ragApis.evaluationApi.deleteEvaluation(evalId);
			emit('refresh');
		}
	} catch (error) {
		console.error('删除评估失败:', error);
		toast.showToast('删除评估失败，请稍后重试', 'warning');
	}
};

const getDatasets = async () => {
	if (!Array.isArray(props.evals) || mode.getMode() === 'Prompt') return;
	for (const evaluation of props.evals) {
		if (!datasets.value[evaluation.dataset_id]) {
			try {
				const response = await ragApis.datasetApi.getDatasetDetail(evaluation.dataset_id);
				datasets.value[evaluation.dataset_id] = response.data;
			} catch (error) {
				console.error('获取数据集信息失败:', error);
				toast.showToast('获取数据集信息失败，请稍后重试', 'warning');
			}
		}
	}
}

const sortEvals = () => {
	if (evaluations.value.length > 0) {
		if(mode.getMode() === 'RAG') {
			evaluations.value.sort((a, b) => b.id - a.id);
		} else if (mode.getMode() === 'Prompt') {
			evaluations.value.sort((a, b) => b.round_number - a.round_number);
		}
	}
};

const refresher = setInterval(() => {
	if (mode.getMode() === 'Prompt') return;
	if (evaluations.value.length > 0) {
		for (const evaluation of evaluations.value) {
			if (evaluation.status === '进行中') {
				emit('no-loading-refresh');
			}
		}
	}
}, 1000);

const handleRun = async (evaluation) => {
	if (evaluation.status === '进行中') {
		toast.showToast('评估任务正在运行中，请稍后再试', 'warning');
		return;
	}

	if (evaluation.status === '已完成') {
		toast.showToast('评估任务已完成，请查看结果', 'warning');
		return;
	}

	const timer = setTimeout(() => {
		toast.showToast('评估任务已启动', 'success');
		emit('no-loading-refresh')
	}, 1000);
	try {
		const response = await ragApis.evaluationApi.runEvaluation(evaluation.id);
		if (response.status === 200) {
			toast.showToast(response.data.message, 'success');
			emit('refresh');
		} else {
			toast.showToast('启动评估任务失败，请稍后重试', 'error');
			clearTimeout(timer);
		}
	} catch (error) {
		console.error('启动评估任务失败:', error);
		toast.showToast('启动评估任务失败，请稍后重试', 'error');
		clearTimeout(timer);
	}
	emit('refresh');
};

const formatDate = (dateString) => {
	if (!dateString) return '未知时间';
	const date = new Date(dateString);
	return date.toLocaleString();
};
</script>

<template>
	<div class="dataset-table">
		<div class="table-responsive">
			<table>
				<thead>
				<tr>
					<th>ID</th>
					<th>名称</th>
					<th>描述</th>
					<th v-if="mode.getMode() === 'RAG'">评估数据集</th>
					<th>创建时间</th>
					<th v-if="mode.getMode() === 'RAG'">状态</th>
					<th>操作</th>
				</tr>
				</thead>
				<tbody v-if="!loading && evals.length > 0">
				<tr v-for="evaluation in evaluations" :key="evaluation.id">
					<td>{{ evaluation.id }}</td>
					<td>{{ evaluation.name }}</td>
					<td class="description-cell">{{ evaluation.description || '无描述' }}</td>
					<td v-if="mode.getMode() === 'RAG'">{{ datasets[evaluation.dataset_id] ? datasets[evaluation.dataset_id]["name"] : ""}}</td>
					<td>{{ formatDate(evaluation.created_at) }}</td>
					<td v-if="mode.getMode() === 'RAG'">
						<i v-if="evaluation.status === '进行中'" class="fa-solid fa-spinner fa-spin"></i>
						{{evaluation.status}}
					</td>
					<td class="actions-cell">
						<button
							v-if="mode.getMode() === 'RAG'"
							class="action-btn run-btn"
							@click="handleRun(evaluation)"
							:class="{ 'disabled': evaluation.status === '进行中' || evaluation.status === '已完成' }"
						>
							<i class="fa-solid fa-play"></i>
							运行
						</button>
						<button
							class="action-btn view-btn"
							@click="handleView(evaluation)"
							:class="{ 'disabled': evaluation.status === '等待中' || evaluation.status === '进行中' }"
						>
							<i class="fa-solid fa-eye"></i>
							查看结果
						</button>
						<button
							class="action-btn edit-btn"
							@click="handleEdit(evaluation)"
						>
							<i class="fa-solid fa-pen"></i>
							编辑
						</button>
						<button
							v-if="mode.getMode() === 'RAG'"
							class="action-btn delete-btn"
							@click="handleDelete(evaluation.id)"
						>
							<i class="fa-solid fa-trash"></i>
							删除
						</button>
					</td>
				</tr>
				</tbody>
				<tbody v-else-if="loading">
				<tr>
					<td colspan="7" >
						<LoaderComponent>
							加载评估记录...
						</LoaderComponent>
					</td>
				</tr>
				</tbody>
				<tbody v-else>
				<tr class="empty">
					<td colspan="7">
						<slot name="empty" />
					</td>
				</tr>
				</tbody>
			</table>
		</div>
	</div>
</template>

<style scoped>
.dataset-table {
	width: 100%;
	border-radius: 12px;
	box-shadow: 0 4px 12px var(--color-border-hover-shadow-dark);
	background-color: var(--color-background-secondary);
}

table {
	width: 100%;
	border-collapse: collapse;
	overflow: hidden;
}

th, td {
	padding: 16px;
	text-align: left;
	border-bottom: 1px solid var(--color-background-lighter);
}

th {
	background-color: var(--color-nju);
	color: var(--color-text);
	font-weight: 600;
	letter-spacing: 0.5px;
	font-size: 14px;
}

th:first-child {
	border-top-left-radius: 12px;
}

th:last-child {
	border-top-right-radius: 12px;
	width: 480px;
}

td {
	color: var(--color-text);
}

.description-cell {
	max-width: 250px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.actions-cell {
	display: flex;
	gap: 8px;
	justify-content: flex-start;
	align-items: center;
}

.action-btn {
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 16px;
	border: 1px solid var(--color-border);
	background-color: transparent;
	color: var(--color-text-secondary);
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
	font-weight: bold;
	padding: 2px 10px;
}

.action-btn i {
	margin-right: 4px;
}

.action-btn:hover {
	background-color: var(--color-background-lighter);
	border: 1px solid var(--color-background-lighter);
}

.action-btn.disabled{
	background-color: var(--color-background-lighter);
	border: 1px solid var(--color-background-lighter);
	color: var(--color-text-secondary);
	cursor: not-allowed;
	opacity: 0.5;
}

.run-btn:hover {
	background-color: var(--color-nju-lighter);
	border: var(--color-nju-lighter) 1px solid;
}

.run-btn, .run-btn.disabled:hover {
	background-color: var(--color-nju);
	border: var(--color-nju) 1px solid;
	color: white;
}

.view-btn.disabled:hover, .edit-btn.disabled:hover, .delete-btn.disabled:hover {
	color: var(--color-text-secondary);
}

.view-btn:hover {
	color: var(--color-nju-light);
}

.edit-btn:hover {
	color: #4caf50;
}

.delete-btn:hover {
	color: #f44336;
}

tbody tr {
	transition: background-color 0.2s ease;
	font-size: 14px;
}

tbody tr.empty:hover {
	background-color: transparent;
}

tbody tr:last-child td{
	border-bottom: none;
}

.table-responsive {
	width: 100%;
	overflow-x: auto;
}
</style>