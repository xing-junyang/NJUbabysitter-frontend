<script setup>
import { ref, watch } from 'vue';
import { toast } from "@/store/toast";
import ragApis from "@/apis/ragApis";

const props = defineProps({
  visible: Boolean,
  task: Object
});

const emit = defineEmits(['close']);

const imageError = ref(false);
const loading = ref(false);
const currentImageType = ref('comparison');
const chartData = ref(null);

// 获取可视化数据
// 获取可视化数据
const fetchVisualization = async (type) => {
  try {
    loading.value = true;
    imageError.value = false;
    currentImageType.value = type;

    // 获取当前任务的所有评估ID
    const evaluationsResponse = await ragApis.evaluationApi.getEvaluationList(props.task.id);
    const evalIds = evaluationsResponse.data.items.map(e => e.id).join(',');

    let response;
    switch(type) {
      case 'comparison':
        response = await ragApis.evaluationApi.getEvaluationComparison(
            props.task.id,
            {
              eval_ids: evalIds,
              data_only: false
            }
        );
        break;
      case 'trend':
        response = await ragApis.evaluationApi.getEvaluationTrend(
            props.task.id,
            { data_only: false }
        );
        break;
      case 'heatmap':
        response = await ragApis.evaluationApi.getEvaluationHeatmap(
            props.task.id,
            { data_only: false }
        );
        break;
    }

    chartData.value = response.data;
    toast.showToast(`${type}数据加载成功`, 'success');
  } catch (error) {
    console.error(`获取${type}数据失败:`, error);
    imageError.value = true;
    toast.showToast(`获取${type}数据失败`, 'error');
  } finally {
    loading.value = false;
  }
};

// 默认加载comparison数据
watch(() => props.visible, (visible) => {
  if (visible && props.task) {
    fetchVisualization('comparison');
  }
});
</script>

<template>
  <div v-if="visible" class="modal-overlay" @click.self="emit('close')">
    <div class="modal-container">
      <div class="modal-header">
        <h2>{{ chartData?.task?.name || '任务' }} - 结果可视化 ({{ currentImageType }})</h2>
        <button class="close-btn" @click="emit('close')">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="modal-content">
        <!-- 图片展示区域 -->
        <div class="image-container">
          <LoaderComponent v-if="loading" />
          <img
              v-else-if="chartData?.chart?.image && !imageError"
              :src="'data:image/png;base64,' + chartData.chart.image"
              @error="imageError = true"
              :alt="`${currentImageType}可视化结果`"
          >
          <div v-else class="error-placeholder">
            <i class="fa-solid fa-image"></i>
            <span>无法加载图表</span>
          </div>
        </div>

        <!-- 按钮区域 -->
        <div class="button-group">
          <button
              class="action-btn"
              :class="{ 'active-btn': currentImageType === 'comparison' }"
              @click="fetchVisualization('comparison')"
          >
            <i class="fa-solid fa-chart-bar"></i>
            多轮对比
          </button>
          <button
              class="action-btn"
              :class="{ 'active-btn': currentImageType === 'trend' }"
              @click="fetchVisualization('trend')"
          >
            <i class="fa-solid fa-chart-line"></i>
            趋势分析
          </button>
          <button
              class="action-btn"
              :class="{ 'active-btn': currentImageType === 'heatmap' }"
              @click="fetchVisualization('heatmap')"
          >
            <i class="fa-solid fa-table-cells-large"></i>
            指标热力
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background-color: var(--color-background);
  border-radius: 12px;
  width: 80%;
  max-width: 800px;
  padding: 20px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);

}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.image-container {
  position: relative;
  min-height: 400px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.error-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #6c757d;
  font-size: 1.2rem;
  gap: 8px;
}

.error-placeholder i {
  font-size: 3rem;
  opacity: 0.5;
}

.button-group {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 20px;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background-color: #3A3A3AFF;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background-color: var(--color-nju-lighter);
}

.active-btn {
  background-color: var(--color-nju);
  box-shadow: 0 0 0 2px var(--color-border);
}
.image-container {
  position: relative;
  width: 100%;
  height: 500px; /* 固定容器高度 */
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8f9fa;
  border-radius: 8px;
  overflow: hidden; /* 隐藏超出部分 */
}

.image-container img {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain; /* 保持比例填充 */
}

/* 响应式调整 */
@media (max-width: 768px) {
  .image-container {
    height: 300px;
  }
}
</style>