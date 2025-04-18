<script setup>
import {ref, onMounted, watch} from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";

const props = defineProps({
	task: {
		type: Object,
		default: () => ({})
	}
});

const emit = defineEmits(['edit', 'delete', 'goto']);

const handleEdit = () => {
	emit('edit', props.task);
};

const handleDelete = () => {
	emit('delete', props.task.id);
};

const gotoTaskDetail = () => {
	emit('goto', props.task.id);
};
</script>

<template>
	<div class="task-item-container">
		<div class="upper-section">
			<div class="task-basic-info">
				<h3>{{ task.name }}</h3>
				<p>{{ task.description }}</p>
			</div>
			<div class="task-actions">
				<button @click="handleEdit">
					<i class="fa-solid fa-pen"></i>
				</button>
				<button @click="handleDelete">
					<i class="fa-solid fa-trash"></i>
				</button>
			</div>
		</div>
		<div class="lower-section">
			<div class="create-time">
				<span>
					<i class="fa-solid fa-calendar-alt"></i>
                    创建时间
					{{ new Date(task.created_at).toLocaleDateString() }}
					{{ new Date(task.created_at).toLocaleTimeString() }}
				</span>
			</div>
			<div class="task-detail">
				<a @click="gotoTaskDetail" class="goto-task-detail-button">
					查看任务详细信息
					<i class="fas fa-arrow-right"></i>
				</a>
			</div>
		</div>
	</div>
</template>

<style scoped>
.task-item-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 18px 10px;
	border: 2px solid var(--color-border);
	border-radius: 24px;
	transition: background-color 0.2s;
}

.task-item-container:hover {
	background-color: var(--color-background-secondary);
}

.upper-section{
	display: flex;
	justify-content: space-between;
	width: 100%;
	padding: 6px 20px;
}

.task-basic-info{
	display: flex;
	flex-direction: column;
}

.task-basic-info h3 {
	font-size: 2.4rem;
	font-weight: 600;
	color: var(--color-text);
	margin: 0;
	text-align: start;
}

.task-basic-info p {
	font-size: 1.6rem;
	color: var(--color-text-secondary);
	margin: 0;
	text-align: start;
	max-width: 600px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.task-actions {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
}

.task-actions button {
	background: transparent;
	border: none;
	color: var(--color-text);
	cursor: pointer;
	font-size: 1.6rem;
	width: 36px;
	height: 36px;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: 50%;
	transition: background-color 0.2s;
}

.task-actions button:hover {
	background-color: rgba(255, 255, 255, 0.2);
}

.lower-section {
	display: flex;
	justify-content: space-between;
	width: 100%;
	padding: 6px 20px;
}

.create-time {
	display: flex;
	align-items: center;
	gap: 10px;
	color: var(--color-text-secondary);
	font-size: 1.4rem;
}

.task-detail {
	display: flex;
	align-items: center;
	justify-content: center;
	gap: 10px;
}

.goto-task-detail-button {
	display: inline-flex;
	align-items: center;
	gap: 0.5rem;
	color: var(--color-nju-lighter);
	text-decoration: none;
	font-weight: 600;
	transition: all 0.3s ease;
	font-size: 1.4rem;
	cursor: pointer;
}

.goto-task-detail-button:hover {
	color: var(--color-nju-light);
	gap: 0.8rem;
}
</style>