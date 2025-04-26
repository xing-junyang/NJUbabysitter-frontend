<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import ragApis from '@/apis/ragApis';
import promptApis from "@/apis/promptApis";
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import {toast} from "@/store/toast";
import {mode} from "@/store/mode";
import {formatDate, parseFileType} from "@/store/utils";
import LoaderComponent from "@/components/LoaderComponent.vue";
import CopyComponent from "@/components/CopyComponent.vue";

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

const radarImage = ref('');
const promptRadarImage = ref('');

// 合并watch监听器
watch(() => props.visible, async (newVal) => {
  if(newVal) {
    await getEvalResults(props.eval.id);  // 先等待评估详情加载完成
    if (mode.getMode() === 'RAG') {
      await getRadarImage(props.eval.id);
    } else {
      await getPromptRadarImage(props.eval.id);
    }
  }
});

const getEvalResults = async (evalId) => {
	loading.value = true;
	console.log('getting result', props.eval.id);
	try {
		if (mode.getMode() === 'RAG'){
			const response = await ragApis.evaluationApi.getEvaluationResults(evalId);
			evalDetail.value = response.data;
		} else {
			const response = await promptApis.evaluationApi.getEvaluationResults(evalId);
			if (!response.data.success) {
				toast.showToast('获取评估结果失败，请稍后重试', 'warning');
				return;
			}
			console.log('response.data', response.data);
			evalDetail.value.evaluation = response.data.data;
		}
	} catch (error) {
		console.error('获取评估结果失败:', error);
		toast.showToast('获取评估结果失败，请稍后重试', 'warning');
	} finally {
		console.log('evalDetail.value', evalDetail.value);
		loading.value = false;
	}
};

const getRadarImage = async (evalId) => {
  try {
    const response = await ragApis.evaluationApi.getEvaluationRadar(evalId);
    radarImage.value = 'data:image/png;base64,' + response.data.chart.image;
  } catch (error) {
    console.error('获取雷达图失败:', error);
    toast.showToast('获取雷达图失败', 'warning');
  }
};

const getPromptRadarImage = async (evalId) => {
  try {
    // 确保使用正确的task_id
    const taskId = evalDetail.value.evaluation?.task_id || evalId;
    // 直接从props.eval获取round_number，因为evalDetail可能还未加载
    const roundNumber = props.eval?.round_number || evalDetail.value.evaluation?.round_number;

    if (!taskId) {
      throw new Error('缺少task_id参数');
    }
    if (!roundNumber) {
      throw new Error('缺少round_number参数');
    }

    const response = await promptApis.evaluationApi.getDimensionDetails(taskId, {
      type: 'image',
      base64: true,
      round: roundNumber
    });

    console.log('雷达图API响应:', response);
    if (!response.data?.data?.image) {
      throw new Error('无效的响应数据');
    }

    promptRadarImage.value = 'data:image/png;base64,' + response.data.data.image;
  } catch (error) {
    console.error('获取Prompt雷达图失败:', error);
    console.error('完整错误:', error);
    toast.showToast(`获取Prompt雷达图失败: ${error.message}`, 'warning');
  }
};

const downloadRadarImage = () => {
  const image = mode.getMode() === 'RAG' ? radarImage.value : promptRadarImage.value;
  if (!image) return;

  const link = document.createElement('a');
  link.href = image;
  link.download = `评估雷达图_${props.eval.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


const closeModal = () => {
	emit('close');
}
</script>

<template>
	<DefaultModal
		:show="visible"
		:width="mode.getMode() === 'RAG' ? '550px' : '1200px'"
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
					<div class="eval-details-left">
						<div class="detail-header">
							<div class="eval-name">{{ evalDetail.evaluation.name || '未知' }}</div>
							<div class="eval-id">ID: {{ evalDetail.evaluation.id || '未知' }}</div>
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

							<div
								v-if="mode.getMode()==='RAG'"
								class="detail-item"
							>
							<span class="item-label">
								<i class="fa-solid fa-check-circle"></i>
								评估状态
							</span>
								<span class="item-value">{{evalDetail.evaluation.status}}</span>
							</div>

							<div
								v-if="mode.getMode() === 'RAG'"
								class="detail-item"
							>
							<span class="item-label">
								<i class="fa-solid fa-file-alt"></i>
								评估指标数量
							</span>
								<span
									class="item-value"
								>
								{{evalDetail.results.length === 0 ? '暂未评估' : evalDetail.results.length }}
							</span>
							</div>
						</div>

						<div class="detail-section" v-if="evalDetail.evaluation.description">
							<div class="section-label">描述</div>
							<div class="description-content">{{ evalDetail.evaluation.description }}</div>
						</div>

						<div
							v-if="mode.getMode() === 'RAG'"
							class="detail-section"
						>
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
                <!-- 添加雷达图显示区域 -->
                <div v-if="radarImage" class="radar-chart-container">
                  <div class="section-label">评估指标雷达图</div>
                  <img :src="radarImage" alt="评估雷达图" class="radar-image" />
                  <button @click="downloadRadarImage" class="download-btn">
                    <i class="fa-solid fa-download"></i> 下载图片
                  </button>
                </div>
							</div>
						</div>

						<div
							v-if="mode.getMode() === 'Prompt'"
							class="detail-section"
						>
							<div class="section-label">评估结果</div>
							<div class="detail-item">
							<span class="item-label">
								<i class="fa-solid fa-dashboard"></i>
								评估指标名称
							</span>
								<span class="item-value">{{evalDetail.evaluation.evaluation_results.metric_name}}</span>
							</div>
							<div class="detail-item">
							<span class="item-label">
								<i class="fa-solid fa-chart-line"></i>
								警告级别
							</span>
								<span class="item-value">{{evalDetail.evaluation.evaluation_results.warning_level}}</span>
							</div>

							<div class="eval-result-container">
								<div
									v-if="evalDetail.evaluation.evaluation_results.dimension_evaluations.length === 0"
									class="eval-empty-result"
								>
									暂无评估分数详情
								</div>
								<div v-else>
									<table class="eval-result-table">
										<thead>
										<tr>
											<th>指标名称</th>
											<th>详细信息</th>
											<th>分数</th>
										</tr>
										</thead>
										<tbody>
										<tr v-for="(result, index) in evalDetail.evaluation.evaluation_results.dimension_evaluations" :key="index">
											<td>{{ result.dimension_name }}</td>
											<td>{{ result.reasoning }}</td>
											<td>{{ result.score }}</td>
										</tr>
										<tr>
											<td>平均值</td>
											<td></td>
											<td>
												{{ (evalDetail.evaluation.evaluation_results.dimension_evaluations.reduce((acc, result) => acc + parseFloat(result.score), 0) / evalDetail.evaluation.evaluation_results.dimension_evaluations.length).toFixed(3) }}
											</td>
										</tr>
										<tr>
											<td>综合得分</td>
											<td></td>
											<td>
												{{ evalDetail.evaluation.evaluation_results.total_score }}
											</td>
										</tr>
										</tbody>
									</table>
								</div>
                <div
                  v-if="mode.getMode() === 'Prompt'"
                  class="detail-section"
                >
                  <div class="section-label">评估维度雷达图</div>
                  <img :src="promptRadarImage" alt="评估雷达图" class="radar-image" />
                  <button @click="downloadRadarImage" class="download-btn">
                    <i class="fa-solid fa-download"></i> 下载图片
                  </button>
                </div>
							</div>
						</div>
					</div>

					<div class="eval-details-right" v-if="mode.getMode() === 'Prompt'">
						<div class="detail-section">
							<div class="section-label">
								<span>原始 Prompt</span>
								<CopyComponent :text="evalDetail.evaluation.original_prompt" />
							</div>
							<div class="description-content">{{ evalDetail.evaluation.original_prompt }}</div>
						</div>
						<div class="detail-section">
							<div class="section-label">
								<span>优化版 Prompt</span>
								<CopyComponent :text="evalDetail.evaluation.optimized_prompt" />
							</div>
							<div class="description-content">{{ evalDetail.evaluation.optimized_prompt }}</div>
						</div>
						<div class="detail-section">
							<div class="section-label">
								<span>优化意见</span>
								<CopyComponent :text="evalDetail.evaluation.optimization_log.optimization_reasoning" />
							</div>
							<div class="description-content">{{ evalDetail.evaluation.optimization_log.optimization_reasoning }}</div>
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
	flex-direction: row;
}

.eval-details-left {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.eval-details-right {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12px;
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
	display: flex;
	align-items: center;
	justify-content: space-between;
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
	user-select: text;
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

.eval-result-table th{
	white-space: nowrap;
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
.radar-chart-container {
  margin-top: 20px;
  padding: 16px;
  background-color: var(--color-background);
  border-radius: 8px;
  text-align: center;
}

.radar-image {
  width: 100%;
  max-width: 500px;
  margin: 0 auto 10px;
  display: block;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.download-btn {
  padding: 8px 16px;
  background-color: var(--color-nju);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.download-btn:hover {
  background-color: var(--color-nju-lighter);
}
</style>

