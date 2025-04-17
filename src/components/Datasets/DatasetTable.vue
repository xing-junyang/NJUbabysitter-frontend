<script setup>
import { ref, onMounted, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import {toast} from "@/store/toast";

const props = defineProps({
	datasets: {
		type: Array,
		required: true
	},
	loading: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['refresh', 'edit', 'view']);

const handleEdit = (dataset) => {
	emit('edit', dataset);
};

const handleView = (dataset) => {
	emit('view', dataset);
};

const handleDelete = async (datasetId) => {
	try {
		if (confirm('确定要删除此数据集吗？此操作不可撤销。')) {
			await ragApis.datasetApi.deleteDataset(datasetId);
			emit('refresh');
		}
	} catch (error) {
		console.error('删除数据集失败:', error);
		toast.showToast('删除数据集失败，请稍后重试', 'warning');
	}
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
					<th>创建时间</th>
					<th>操作</th>
				</tr>
				</thead>
				<tbody v-if="!loading && datasets.length > 0">
				<tr v-for="dataset in datasets" :key="dataset.id">
					<td>{{ dataset.id }}</td>
					<td>{{ dataset.name }}</td>
					<td class="description-cell">{{ dataset.description || '无描述' }}</td>
					<td>{{ formatDate(dataset.created_at) }}</td>
					<td class="actions-cell">
						<button class="action-btn view-btn" @click="handleView(dataset)">
							<i class="fa-solid fa-eye"></i>
						</button>
						<button class="action-btn edit-btn" @click="handleEdit(dataset)">
							<i class="fa-solid fa-pen"></i>
						</button>
						<button class="action-btn delete-btn" @click="handleDelete(dataset.id)">
							<i class="fa-solid fa-trash"></i>
						</button>
					</td>
				</tr>
				</tbody>
				<tbody v-else-if="loading">
				<tr>
					<td colspan="5" >
						<div class="loading-cell">
							<div class="loader"></div>
							<span>加载数据集...</span>
						</div>
					</td>
				</tr>
				</tbody>
				<tbody v-else>
					<tr class="empty">
						<td colspan="5">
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
	overflow: hidden;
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
	width: 36px;
	height: 36px;
	border-radius: 50%;
	border: none;
	background-color: transparent;
	color: var(--color-text-secondary);
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
}

.action-btn:hover {
	background-color: var(--color-background-lighter);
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

.loading-cell, .empty-cell {
	height: 200px;
	text-align: center;
	color: var(--color-text-secondary);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 16px;
}

.loading-cell, .empty-cell i {
	font-size: 48px;
	opacity: 0.6;
}

.loading-cell, .empty-cell span {
	font-size: 13px;
	color: var(--color-text-secondary);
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

tbody tr {
	cursor: pointer;
	transition: background-color 0.2s ease;
	font-size: 14px;
}

tbody tr:hover {
	background-color: var(--color-background-lighter);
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