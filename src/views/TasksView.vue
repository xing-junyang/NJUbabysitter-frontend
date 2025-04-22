<script setup>
import {ref, onMounted, computed, watch} from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import TaskForm from "@/components/Tasks/TaskForm.vue";
import CustomMetricForm from "@/components/Metrics/CustomMetricForm.vue";
import {mode} from "@/store/mode";
import PaginationComponent from "@/components/PaginationComponent.vue";
import LoaderComponent from "@/components/LoaderComponent.vue";
import TaskItem from "@/components/Tasks/TaskItem.vue";
import {toast} from "@/store/toast";
import router from "@/router";

// 状态变量
const tasks = ref([]);
const totalItems = ref(0);
const totalPages = ref(1);
const currentPage = ref(1);
const perPage = ref(10);
const loading = ref(true);
const searchQuery = ref('');
const showCustomMetricForm = ref(false);
const showNewTaskForm = ref(false);
const showEditTaskForm = ref(false);
const selectedTask = ref(null);
const errorMessage = ref('');

// 计算属性
const filteredTasks = computed(() => {
	if (!searchQuery.value) return tasks.value;

	const query = searchQuery.value.toLowerCase();
	return tasks.value.filter(task =>
		task.name.toLowerCase().includes(query) ||
		(task.description && task.description.toLowerCase().includes(query))
	);
});

// 生命周期钩子
onMounted(() => {
	fetchTasks();
});

// 方法
const handleSearch = () => {
	// 如果使用后端搜索，可以在这里调用fetchDatasets
	// 目前使用前端过滤
};

const clearSearch = () => {
	searchQuery.value = '';
};

const openNewTaskForm = () => {
	showNewTaskForm.value = true;
};

const openNewCustomMetricForm = () => {
  showCustomMetricForm.value = true;
};

const openEditTaskForm = (task) => {
	selectedTask.value = task;
	showEditTaskForm.value = true;
};

const deleteTask = async (taskId) => {
	if (!confirm('确定要删除此任务吗？此操作不可撤销。')) {
		return;
	}

	try {
		if (mode.getMode() === 'RAG'){
			await ragApis.taskApi.deleteTask(taskId);
		}else if (mode.getMode() === 'Prompt'){
			await promptApis.taskApi.deleteTask(taskId);
		} else {
			throw new Error('Unsupported mode');
		}
		toast.showToast('任务删除成功', 'success');
		refreshTasks();
	} catch (error) {
		console.error('删除任务失败:', error);
		toast.showToast('无法删除任务，请稍后重试', 'error');
	}
};

const fetchTasks = async () => {
	loading.value = true;
	errorMessage.value = '';

	try {
		let response = null;
		if (mode.getMode() === 'RAG'){
			response = await ragApis.taskApi.getTaskList({
				page: currentPage.value,
				per_page: perPage.value
			});
		}else if (mode.getMode() === 'Prompt'){
			response = await promptApis.taskApi.getTaskList({
				page: currentPage.value,
				per_page: perPage.value
			});
		} else {
			throw new Error('Unsupported mode');
		}

		if (mode.getMode() === 'RAG'){
			tasks.value = response.data.items || [];
		} else if (mode.getMode() === 'Prompt'){
			tasks.value = response.data.data.items || [];
		}

		totalItems.value = response.data.total || tasks.value.length;
		totalPages.value = response.data.total_pages || Math.ceil(totalItems.value / perPage.value);

		console.log(response.data)

		if (tasks.value.length === 0 && currentPage.value > 1 && totalPages.value > 0) {
			currentPage.value = totalPages.value;
			await fetchTasks();
		}
	} catch (error) {
		console.error('获取任务列表失败:', error);
		errorMessage.value = '无法加载任务列表，请稍后重试';
	} finally {
		loading.value = false;
	}
}

const handlePageChange = (page) => {
	currentPage.value = page;
	fetchTasks();
};

const refreshTasks = () => {
	tasks.value = [];
	fetchTasks();
};

const gotoTask = (taskId) => {
	router.push({
		name: 'TaskDetailsView',
		params: {taskId: taskId}
	})
}

// 监听
watch(mode.getModeRef(), () => {
	refreshTasks();
}, {deep: true})
</script>

<template>
	<div class="tasks-container">
		<!-- 头部区域 -->
		<div class="header-section">
			<div class="title-section">
				<h1>任务管理</h1>
				<p class="subtitle">建立任务进行多轮评估，分析变化趋势</p>
			</div>

			<!-- 搜索和上传按钮 -->
			<div class="actions-section">
				<div class="search-bar">
					<i class="fa-solid fa-search search-icon"></i>
					<input
						type="text"
						v-model="searchQuery"
						placeholder="搜索任务..."
						@input="handleSearch"
					/>
					<button v-if="searchQuery" class="clear-search" @click="clearSearch">
						<i class="fa-solid fa-times"></i>
					</button>
				</div>

				<button
					v-if="mode.getMode() === 'Prompt'"
					class="upload-btn metric-btn"
					@click="openNewCustomMetricForm"
				>
					<i class="fa-solid fa-dashboard"></i>
					自定义指标管理
				</button>

				<button class="upload-btn" @click="openNewTaskForm">
					<i class="fa-solid fa-plus-circle"></i>
					新建任务
				</button>
			</div>
		</div>

		<!-- 错误消息 -->
		<div v-if="errorMessage" class="error-message-container">
			<i class="fa-solid fa-exclamation-circle"></i>
			<span>{{ errorMessage }}</span>
			<button class="retry-btn" @click="fetchTasks">
				<i class="fa-solid fa-rotate"></i>
				重试
			</button>
		</div>

		<!-- 任务列表 -->
		<LoaderComponent v-if="loading">
			加载任务列表...
		</LoaderComponent>
		<div v-else class="tasks-list">
			<div v-if="!loading && filteredTasks.length === 0" class="no-tasks-message">
				<div v-if="tasks.length === 0" class="empty-state">
					<div class="empty-icon">
						<i class="fa-solid fa-tasks"></i>
					</div>
					<h3>暂无已建立的任务</h3>
					<p>您还没有建立任何任务，请点击<br>"新建任务"按钮添加您的第一个任务。</p>
					<button class="upload-btn" @click="openNewTaskForm">
						<i class="fa-solid fa-upload"></i>
						新建任务
					</button>
				</div>
				<div v-else class="empty-state">
					<div class="empty-icon">
						<i class="fa-solid fa-question-circle"></i>
					</div>
					<h3>没有找到匹配的任务</h3>
					<p>请尝试不同的搜索条件。</p>
				</div>
			</div>
			<div v-else class="tasks-list">
				<TaskItem
					v-for="task in filteredTasks"
					:key="task.id"
					:task="task"
					@edit="openEditTaskForm"
					@delete="deleteTask"
					@goto="gotoTask"
				/>
			</div>
		</div>

		<!-- 分页控件 -->
		<PaginationComponent
			v-if="searchQuery === ''"
			:current-page="currentPage"
			:total-pages="totalPages"
			@page-change="handlePageChange"
		/>

		<!-- 弹窗组件 -->
		<TaskForm
			:visible="showNewTaskForm"
			:is-edit="false"
			@close="showNewTaskForm = false"
			@saved="refreshTasks"
		/>

		<TaskForm
			:visible="showEditTaskForm"
			:is-edit="true"
			:task="selectedTask"
			@close="showEditTaskForm = false"
			@saved="refreshTasks"
		/>

    <CustomMetricForm
        :visible="showCustomMetricForm"
        @close="showCustomMetricForm = false"
        @saved="refreshTasks"
    />

	</div>
</template>

<style scoped>
.tasks-container{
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

.metric-btn {
	background-color: var(--color-background-secondary);
}

.metric-btn:hover {
	background-color: var(--color-background-lighter);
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
	max-width: 300px;
	line-height: 2.4rem;
}

.tasks-list{
	display: flex;
	flex-direction: column;
	gap: 2.4rem;
	margin-top: 1rem;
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