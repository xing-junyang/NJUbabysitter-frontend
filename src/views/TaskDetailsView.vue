<script setup>
import {ref, onMounted, computed, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {mode} from "@/store/mode";
import ragApis from "@/apis/ragApis";
import promptApis from "@/apis/promptApis";
import TaskForm from "@/components/Tasks/TaskForm.vue";
import {toast} from "@/store/toast";
import LoaderComponent from "@/components/LoaderComponent.vue";
import EvalTable from "@/components/Evals/EvalTable.vue";
import EvalForm from "@/components/Evals/EvalForm.vue";
import EvalDetail from "@/components/Evals/EvalDetail.vue";
import TaskResultPanel from "@/components/TaskResultPanel.vue";
import PromptResultPanel from "@/components/PromptResultPanel.vue";
// 路由参数
const route = useRoute();
const router = useRouter();

// 状态变量
const taskId = ref(-1);
const task = ref(null);
const loading = ref(true);
const loadingEvaluations = ref(true);
const searchQuery = ref('');
const errorMessage = ref('');
const showEditTaskForm = ref(false);
const showNewEvalForm = ref(false);
const showEditEvalForm = ref(false);
const showEvalResultModal = ref(false);
const tooLongDesc = ref(false);
const isExpanded = ref(false);
const evaluations = ref(null);
const currentEditEval = ref(null);
const currentShowingResultEval = ref(null);
const showTaskResultModal = ref(false);
const currentShowingTaskResult = ref(null);
const filteredEvaluations = computed(() => {
	if (!searchQuery.value) return evaluations.value;
	return evaluations.value.filter(evaluation => evaluation.name.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

// 生命周期钩子
onMounted(async () => {
	// 获取路由参数
	taskId.value = route.params.taskId;
	await fetchTaskDetails();
	await fetchEvaluations();
	checkTooLongDesc();
});

// 方法
const openEditTaskForm = () => {
	showEditTaskForm.value = true;
};

const openNewEvalForm = () => {
	showNewEvalForm.value = true;
};

const openEditEvalForm = (evaluation) => {
	currentEditEval.value = evaluation;
	showEditEvalForm.value = true;
};

const openEvalResultModal = (evaluation) => {
	currentShowingResultEval.value = evaluation;
	showEvalResultModal.value = true;
};

const goBack = () => {
	router.push({
		name: 'TasksView'
	});
};

const deleteTask = async () => {
	if (!confirm('确定要删除此任务吗？此操作不可撤销。')) {
		return;
	}

	try {
		if (mode.getMode() === 'RAG') {
			await ragApis.taskApi.deleteTask(task.value.id);
		} else if (mode.getMode() === 'Prompt') {
			await promptApis.taskApi.deleteTask(task.value.id);
		} else {
			throw new Error('Unsupported mode');
		}
		toast.showToast('任务删除成功', 'success');
		goBack();
	} catch (error) {
		console.error('删除任务失败:', error);
		toast.showToast('无法删除任务，请稍后重试', 'error');
	}
}

const handleSearch = () => {
	// 如果使用后端搜索，可以在这里调用
	// 目前使用前端过滤
};

const clearSearch = () => {
	searchQuery.value = '';
}

const fetchTaskDetails = async () => {
	loading.value = true;
	errorMessage.value = '';

	try {
		let response = null;
		if (mode.getMode() === 'RAG'){
			response = await ragApis.taskApi.getTaskDetail(taskId.value);
			task.value = response.data || {};
		}else if (mode.getMode() === 'Prompt'){
			response = await promptApis.taskApi.getTaskDetail(taskId.value);
			task.value = response.data.data || {};
		} else {
			throw new Error('Unsupported mode');
		}
	} catch (error) {
		console.error('获取任务详细信息失败:', error);
		errorMessage.value = '无法加载任务详细信息，请稍后重试';
	} finally {
		loading.value = false;
		console.log('任务详情:', task.value);
	}
}

const fetchEvaluations = async () => {
	loadingEvaluations.value = true;
	await fetchEvaluationsWithoutLoading()
	loadingEvaluations.value = false;
}

const fetchEvaluationsWithoutLoading = async () => {
	errorMessage.value = '';

	try {
		let response = null;
		if (mode.getMode() === 'RAG'){
			response = await ragApis.evaluationApi.getEvaluationList(taskId.value);
			evaluations.value = response.data.items || [];
		}else if (mode.getMode() === 'Prompt'){
			response = await promptApis.evaluationApi.getEvaluationList(taskId.value);
			evaluations.value = response.data.data || [];
		} else {
			throw new Error('Unsupported mode');
		}

		console.log('评估列表:', evaluations.value);
	} catch (error) {
		console.error('获取评估列表失败:', error);
		errorMessage.value = '无法加载评估列表，请稍后重试';
	}
}


const refreshTaskDetails = async () => {
	await fetchTaskDetails();
	await fetchEvaluations();
	checkTooLongDesc();
}

const refreshEvals = async () => {
	await fetchEvaluations();
}

const expandDesc = () => {
	const descElement = document.getElementById('desc');
	descElement.style.maxHeight = 'none';
	descElement.style.overflow = 'visible';
	descElement.style.textOverflow = 'clip';
	descElement.style.whiteSpace = 'normal';
	descElement.style.transition = 'max-height 0.5s ease-in-out';
	isExpanded.value = true;
}

const collapseDesc = () => {
	const descElement = document.getElementById('desc');
	descElement.style.maxHeight = '100px';
	descElement.style.overflow = 'hidden';
	descElement.style.textOverflow = 'ellipsis';
	descElement.style.whiteSpace = 'nowrap';
	descElement.style.transition = 'max-height 0.5s ease-in-out';
	isExpanded.value = false;
}

const checkTooLongDesc = () => {
	const descElement = document.getElementById('desc');
	console.log('descElement:', descElement);
	if (!descElement) return false;
	console.log('是否过长:', descElement.scrollWidth, descElement.clientWidth);
	tooLongDesc.value = descElement.scrollWidth > descElement.clientWidth;
}
const openTaskResultModal = () => {
  currentShowingTaskResult.value = task.value;
  showTaskResultModal.value = true;
  console.log('打开任务结果面板', task.value); // 调试用
};
</script>

<template>
	<div class="task-details-container">
		<!-- 头部区域 -->
		<div class="header-section">
			<div class="title-section">
				<span class="back" @click="goBack">
					<i class="fa-solid fa-arrow-left"></i>
					返回上一级
				</span>
				<h1>{{task ? '「' + task.name + '」' : ""}}的任务详情</h1>
				<p class="subtitle">查看和编辑任务的详细信息</p>
			</div>

			<!-- 编辑、删除和返回按钮 -->
			<div class="actions-section">
				<button class="action-btn edit-btn" @click="openEditTaskForm">
					<i class="fa-solid fa-pen"></i>
					编辑任务
				</button>
				<button class="action-btn delete-btn" @click="deleteTask">
					<i class="fa-solid fa-trash"></i>
					删除任务
				</button>
			</div>
		</div>

		<!-- 错误消息 -->
		<div v-if="errorMessage" class="error-message-container">
			<i class="fa-solid fa-exclamation-circle"></i>
			<span>{{ errorMessage }}</span>
			<button class="retry-btn" @click="refreshTaskDetails">
				<i class="fa-solid fa-rotate"></i>
				重试
			</button>
		</div>

		<!-- 任务详情区域 -->
		<LoaderComponent v-if="loading" />
		<div v-else class="task-details">
			<div class="task-details-item">
				<i class="fa-solid fa-tag"></i>
				<span class="title">任务 ID</span>
				<span>{{task.id}}</span>
			</div>
			<div class="task-details-item">
				<i class="fa-solid fa-tasks"></i>
				<span class="title">任务名称</span>
				<span>{{task.name}}</span>
			</div>
			<div class="task-details-item">
				<i class="fa-solid fa-calendar-alt"></i>
				<span class="title">创建时间</span>
				<span>{{new Date(task.created_at).toLocaleDateString()}} {{new Date(task.created_at).toLocaleTimeString()}}</span>
			</div>
			<div class="task-details-item">
				<i class="fa-solid fa-clock"></i>
				<span class="title">最新更新时间</span>
				<span>{{new Date(task.updated_at).toLocaleDateString()}} {{new Date(task.updated_at).toLocaleTimeString()}}</span>
			</div>
			<div class="task-details-item">
				<i class="fa-solid fa-check-circle"></i>
				<span class="title">任务状态</span>
				<span>{{task.status}}</span>
			</div>
			<div class="task-details-item" style="align-items: center;">
				<i class="fa-solid fa-satellite"></i>
				<span class="title">使用指标</span>
				<div
					v-if="mode.getMode() === 'RAG'"
					class="metrics"
				>
					<span
						v-for="[key, value] in Object.entries(task.metrics)" :key="key"
						class="metric-items"
					>
						{{value.name}}
					</span>
				</div>
				<div
					v-else
					class="metrics"
				>
					<span
						v-for="name in task.metrics" :key="name"
						class="metric-items"
					>
						{{name}}
					</span>
				</div>
			</div>
			<div class="task-details-item">
				<i class="fa-solid fa-info-circle"></i>
				<span class="title">任务描述</span>
				<div id="desc">{{task.description}}</div>
				<span v-if="tooLongDesc && !isExpanded" class="expand" @click="expandDesc">展开</span>
				<span v-if="tooLongDesc && isExpanded" class="collapse" @click="collapseDesc">收起</span>
			</div>
      <div class="task-details-item">
        <button class="action-btn" @click="openTaskResultModal">
          <i class="fa-solid fa-chart-bar"></i>
          查看任务可视化结果
        </button>
      </div>
    </div>

		<!-- 评估列表头部区域 -->
		<div class="header-section" style="margin-top: 24px;">
			<div class="title-section">
				<h1 style="margin-left: 0;">评估管理</h1>
			</div>

			<!-- 搜索和上传按钮 -->
			<div class="actions-section">
				<div class="search-bar">
					<i class="fa-solid fa-search search-icon"></i>
					<input
						type="text"
						v-model="searchQuery"
						placeholder="搜索评估..."
						@input="handleSearch"
					/>
					<button v-if="searchQuery" class="clear-search" @click="clearSearch">
						<i class="fa-solid fa-times"></i>
					</button>
				</div>

				<button class="action-btn" @click="openNewEvalForm">
					<i class="fa-solid fa-plus-circle"></i>
					新建评估
				</button>
			</div>
		</div>

		<!-- 评估列表区域 -->
		<EvalTable
			:evals="filteredEvaluations"
			:loading="loadingEvaluations"
			@refresh="refreshTaskDetails"
			@edit="openEditEvalForm"
			@view="openEvalResultModal"
			@no-loading-refresh="fetchEvaluationsWithoutLoading"
		>
			<template #empty>
				<div v-if="evaluations.length === 0" class="empty-state">
					<div class="empty-icon">
						<i class="fa-solid fa-database"></i>
					</div>
					<h3>暂无评估</h3>
					<p>您还没有创建任何评估，请点击"新建评估"按钮添加您的第一个评估。</p>
					<button class="action-btn" @click="openNewEvalForm">
						<i class="fa-solid fa-plus-circle"></i>
						新建评估
					</button>
				</div>
				<div v-else class="empty-state">
					<div class="empty-icon">
						<i class="fa-solid fa-question-circle"></i>
					</div>
					<h3>没有找到匹配的评估</h3>
					<p>请尝试不同的搜索条件。</p>
				</div>
			</template>
		</EvalTable>
    <!-- 弹窗组件 -->
		<TaskForm
			:visible="showEditTaskForm"
			:is-edit="true"
			:task="task"
			@close="showEditTaskForm = false"
			@saved="refreshTaskDetails"
		/>

		<EvalForm
			:visible="showNewEvalForm"
			:is-edit="false"
			:task="task"
			@close="showNewEvalForm = false"
			@saved="refreshTaskDetails"
		/>

		<EvalForm
			:visible="showEditEvalForm"
			:is-edit="true"
			:task="task"
			:eval="currentEditEval"
			@close="showEditEvalForm = false"
			@saved="refreshEvals"
		/>

		<EvalDetail
			:visible="showEvalResultModal"
			:eval="currentShowingResultEval"
			@close="showEvalResultModal = false"
		/>
    <TaskResultPanel
        v-if="mode.getMode() === 'RAG'"
        :visible="showTaskResultModal"
        :task="currentShowingTaskResult"
        @close="showTaskResultModal = false"
    />
    <PromptResultPanel
        v-else
        :visible="showTaskResultModal"
        :task="currentShowingTaskResult"
        @close="showTaskResultModal = false"
    />
	</div>
</template>

<style scoped>
.task-details-container{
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
	margin-left: 10px;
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
	text-align: left;
	margin: 0 0 0 -16px;
}

.title-section .back{
	display: flex;
	align-items: center;
	gap: 0.5rem;
	font-size: 16px;
	font-weight: bold;
	color: var(--color-nju-lighter);
	cursor: pointer;
	transition: all 0.3s ease;
}

.title-section .back:hover{
	gap: 0.8rem;
}

.subtitle {
	font-size: 16px;
	color: var(--color-text-secondary);
	text-align: left;
	margin: 0;
}

.actions-section {
	display: flex;
	justify-content: flex-end;
	gap: 1rem;
}

.action-btn {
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

.action-btn:hover {
	background-color: var(--color-nju-lighter);
}

.edit-btn {
	background-color: var(--color-secondary);
}

.edit-btn:hover {
	background-color: var(--color-secondary-lighter);
}

.delete-btn {
	background-color: var(--color-danger);
}

.delete-btn:hover {
	background-color: var(--color-danger-lighter);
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

.task-details{
	display: grid;
	grid-template-columns: 1fr;
	padding: 16px;
	background-color: var(--color-background-secondary);
	border-radius: 12px;
}

.task-details-item {
	display: flex;
	align-items: start;
	gap: 8px;
	padding: 12px;
	border-radius: 8px;
	color: var(--color-text);
	font-size: 16px;
}

.visual-btn i {
  color: white; /* 图标颜色统一 */
}

.task-details-item .title {
	font-weight: bold;
	color: var(--color-text);
	white-space: nowrap;
}

.task-details-item .metrics {
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
}

.task-details-item .metric-items {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 4px 12px;
	border-radius: 16px;
	background-color: var(--color-nju);
	border: 1px solid var(--color-nju);
	white-space: nowrap;
	color: var(--color-text);
	font-size: 14px;
	font-weight: bold;
	transition: all 0.2s;
}

.task-details-item i {
	font-size: 20px;
	color: var(--color-nju-light);
}

.task-details-item span {
	color: var(--color-text-secondary);
	font-size: 16px;
	white-space: nowrap;
}

.task-details-item div {
	color: var(--color-text-secondary);
	font-size: 16px;
	width: 360px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	text-align: left;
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

@media (min-width: 768px) {
	.header-section {
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
	}

	.actions-section {
		justify-content: flex-end;
	}

	.task-details {
		grid-template-columns: 1fr 1fr;
	}
}

.task-details-item .visual-btn {
  margin-top: 16px;
  background-color: var(--color-nju);
  color: white;
}

.task-details-item .visual-btn:hover {
  background-color: var(--color-nju-lighter);
}

.visual-btn:hover i {
  color: white;
}

.visual-tabs button {
  padding: 8px 16px;
  background: var(--color-background-lighter);
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.visual-tabs button.active {
  background: var(--color-nju);
  color: white;
}

</style>