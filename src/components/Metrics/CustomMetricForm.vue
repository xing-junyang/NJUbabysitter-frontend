<script setup>
import { ref, watch } from 'vue';
import DefaultModal from '@/components/Modals/DefaultModal.vue';
import { toast } from "@/store/toast";
import promptApis from "@/apis/promptApis";

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'saved']);
const togglePromptType = (promptType) => {
  const index = formData.value.applicable_prompt_type.indexOf(promptType);
  if (index > -1) {
    formData.value.applicable_prompt_type.splice(index, 1);
  } else {
    formData.value.applicable_prompt_type.push(promptType);
  }
};
// 表单数据结构
const formData = ref({
  name: '',
  applicable_prompt_type: [],
  config: {
    dimensions: [{
      name: '',
      description: '',
      weight: 1,
      evaluation_rules: []
    }],
    thresholds: {
      warning: 0.7,
      critical: 0.5
    }
  }
});

// 添加新维度
const addDimension = () => {
  formData.value.config.dimensions.push({
    name: '',
    description: '',
    weight: 1,
    evaluation_rules: []
  });
};

// 移除维度
const removeDimension = (index) => {
  formData.value.config.dimensions.splice(index, 1);
};

const loading = ref(false);
const errors = ref({});

// 提交表单
const handleSubmit = async () => {
  if (!validateForm()) return;

  loading.value = true;
  try {
    // 创建深拷贝对象，避免Vue响应式代理问题
    const payload = JSON.parse(JSON.stringify({
      name: formData.value.name,
      applicable_prompt_type: [...formData.value.applicable_prompt_type],
      config: {
        dimensions: formData.value.config.dimensions.map(d => ({
          name: d.name,
          description: d.description,
          weight: d.weight
        })),
        thresholds: {
          warning: formData.value.config.thresholds.warning,
          critical: formData.value.config.thresholds.critical
        }
      }
    }));
    await promptApis.metricApi.createMetric(payload);
    toast.showToast('指标创建成功', 'success');
    emit('saved');
    closeModal();
  } catch (error) {
    console.error('创建指标失败:', error);
    toast.showToast('创建指标失败，请稍后重试', 'error');
  } finally {
    loading.value = false;
  }
};

// 表单验证
const validateForm = () => {
  errors.value = {};
  let isValid = true;

  if (!formData.value.name.trim()) {
    errors.value.name = '请输入指标名称';
    isValid = false;
  }

  if (formData.value.applicable_prompt_type.length === 0) {
    errors.value.applicable_prompt_type = '请选择至少一个适用类型';
    isValid = false;
  }

  // 验证每个维度
  formData.value.config.dimensions.forEach((dim, index) => {
    if (!dim.name.trim()) {
      errors.value[`dimension_${index}_name`] = '请输入维度名称';
      isValid = false;
    }
    if (dim.weight <= 0 || dim.weight > 1) {
      errors.value[`dimension_${index}_weight`] = '权重必须在0-1之间';
      isValid = false;
    }
  });

  return isValid;
};

// 关闭模态框
const closeModal = () => {
  emit('close');
  formData.value = {
    name: '',
    applicable_prompt_type: [],
    config: {
      dimensions: [{ name: '', description: '', weight: 1 }],
      thresholds: {
        warning: 0.7,
        critical: 0.5
      }
    }
  };
  errors.value = {};
};
const adjustTextareaHeight = (element) => {
  element.style.height = 'auto';
  element.style.height = `${element.scrollHeight}px`;
};

// 新增状态
const availablePromptTypes = ref(null);
const loadingPromptTypes = ref(false);

// 获取可用的Prompt类型
const getAvailablePromptTypes = async () => {
  loadingPromptTypes.value = true;
  try {
    const response = await promptApis.metricApi.getPromptTypes();
    if (response?.data?.success) {
      availablePromptTypes.value = response.data.data;
    }
  } catch (error) {
    console.error('获取Prompt类型失败:', error);
    toast.showToast('获取Prompt类型失败', 'error');
  } finally {
    loadingPromptTypes.value = false;
  }
};

// 在modal打开时自动获取
watch(() => props.visible, (newVal) => {
  if (newVal) {
    getAvailablePromptTypes();
  }
});
</script>

<template>
  <DefaultModal
      :show="visible"
      width="800px"
      height="auto"
      @closeModal="closeModal"
  >
    <template #title>
      <div class="modal-title-container">
        <h2>新建 Prompt 指标</h2>
        <button class="close-btn" @click="closeModal">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </template>

    <template #content>
      <div class="form-container">
        <form @submit.prevent="handleSubmit">
          <div class="form-content">
            <!-- 基础信息 -->
            <div class="form-group">
              <label for="name">指标名称 <span class="required">*</span></label>
              <input
                  id="name"
                  type="text"
                  v-model="formData.name"
                  :class="{'input-error': errors.name}"
                  placeholder="输入指标名称"
              />
              <div class="error-message" v-if="errors.name">{{ errors.name }}</div>
            </div>

            <!-- 修改适用类型部分 -->
            <div class="form-group">
              <label>适用 Prompt 类型 <span class="required">*</span></label>
              <div v-if="loadingPromptTypes" class="loading-prompt-types">
                <i class="fa-solid fa-spinner fa-spin"></i> 加载中...
              </div>
              <div v-else-if="availablePromptTypes" class="prompt-type-container">
                <div
                    v-for="promptCategory in Object.keys(availablePromptTypes)"
                    class="prompt-type-category-container"
                    :key="promptCategory"
                >
                  <span class="prompt-type-category-container title">{{promptCategory}}</span>
                  <span
                      v-for="promptItem in availablePromptTypes[promptCategory]"
                      class="prompt-type-item-container"
                      :class="{'active': formData.applicable_prompt_type.includes(promptItem)}"
                      :key="promptItem"
                      @click="togglePromptType(promptItem)"
                  >
          {{promptItem}}
        </span>
                </div>
              </div>
              <div class="error-message" v-if="errors.applicable_prompt_type">
                {{ errors.applicable_prompt_type }}
              </div>
            </div>


            <!-- 评估维度 -->
            <div class="form-group">
              <label>评估维度 <span class="required">*</span></label>
              <div
                  v-for="(dimension, index) in formData.config.dimensions"
                  :key="index"
                  class="dimension-item"
              >
                <div class="dimension-row">
                  <div class="dimension-field">
                    <label>维度名称</label>
                    <input
                        type="text"
                        v-model="dimension.name"
                        :class="{'input-error': errors[`dimension_${index}_name`]}"
                        placeholder="输入维度名称"
                    />
                    <div class="error-message" v-if="errors[`dimension_${index}_name`]">
                      {{ errors[`dimension_${index}_name`] }}
                    </div>
                  </div>
                  <div class="dimension-field">
                    <label>权重 (0-1)</label>
                    <input
                        type="number"
                        v-model.number="dimension.weight"
                        min="0"
                        max="1"
                        step="0.1"
                        :class="{'input-error': errors[`dimension_${index}_weight`]}"
                    />
                    <div class="error-message" v-if="errors[`dimension_${index}_weight`]">
                      {{ errors[`dimension_${index}_weight`] }}
                    </div>
                  </div>
                  <button
                      type="button"
                      class="remove-dimension-btn"
                      @click="removeDimension(index)"
                  >
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
                <div class="dimension-field">
                  <label>维度描述</label>
                  <textarea
                      v-model="dimension.description"
                      @input="(e) => adjustTextareaHeight(e.target)"
                      placeholder="输入维度描述（可选）"
                      style="min-height: 60px; resize: none; overflow: hidden;"
                  ></textarea>
                </div>
              </div>
              <button
                  type="button"
                  class="add-dimension-btn"
                  @click="addDimension"
              >
                <i class="fa-solid fa-plus"></i> 添加维度
              </button>
            </div>

            <!-- 阈值设置 -->
            <div class="form-group">
              <label>阈值设置</label>
              <div class="threshold-container">
                <div class="threshold-field">
                  <label>警告阈值</label>
                  <input
                      type="number"
                      v-model.number="formData.config.thresholds.warning"
                      min="0"
                      max="1"
                      step="0.1"
                  />
                </div>
                <div class="threshold-field">
                  <label>严重阈值</label>
                  <input
                      type="number"
                      v-model.number="formData.config.thresholds.critical"
                      min="0"
                      max="1"
                      step="0.1"
                  />
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="cancel-btn" @click="closeModal">取消</button>
              <button type="submit" class="submit-btn" :disabled="loading">
                <span v-if="!loading">创建指标</span>
                <i v-else class="fa-solid fa-spinner fa-spin"></i>
              </button>
            </div>
          </div>
        </form>
      </div>
    </template>
  </DefaultModal>
</template>

<style scoped>
.form-container {
  padding: 16px 0 24px;
  max-height: 70vh; /* 限制最大高度 */
  overflow-y: auto; /* 添加垂直滚动条 */
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 600px; /* 最小宽度 */
  padding-right: 8px; /* 为滚动条留出空间 */
}

/* 维度容器添加滚动 */
.dimension-item {
  max-height: 200px;
  overflow-y: auto;
  margin-bottom: 16px;
  padding: 12px;
  background-color: var(--color-background-secondary);
  border-radius: 8px;
}

/* 调整输入框和文本区域样式 */
input[type="text"],
input[type="number"],
textarea {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  background-color: transparent;
  color: var(--color-text);
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: var(--color-background-secondary);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-lighter);
}

/* 新增维度相关样式 */
.dimension-item {
  margin-bottom: 16px;
  padding: 12px;
  background-color: var(--color-background-secondary);
  border-radius: 8px;
}

.dimension-row {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}

.dimension-field {
  flex: 1;
}

.dimension-field label {
  display: block;
  margin-bottom: 4px;
  font-size: 14px;
}

.remove-dimension-btn {
  background: none;
  border: none;
  color: #f44336;
  cursor: pointer;
  align-self: flex-end;
  padding: 0 8px;
}

.add-dimension-btn {
  background-color: var(--color-background-secondary);
  border: 1px dashed var(--color-border);
  color: var(--color-text);
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

.threshold-container {
  display: flex;
  gap: 16px;
}

.threshold-field {
  flex: 1;
}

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
  flex-direction: column;
  gap: 16px;
}

.form-group {
  margin-bottom: 16px;
}

label {
  display: block;
  margin-bottom: 8px;
  color: var(--color-text);
  font-weight: 500;
}

input[type="text"] {
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  background-color: var(--color-background-secondary);
  color: var(--color-text);
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
input[type="number"]::-webkit-outer-spin-button,
input[type="number"]::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* Firefox */
input[type="number"] {
  -moz-appearance: textfield;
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

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}
textarea {
  min-height: 60px;
  resize: none;
  overflow: hidden;
  transition: height 0.2s;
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
.loading-prompt-types {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  color: var(--color-text-secondary);
}

.prompt-type-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 6px;
  background-color: var(--color-background-secondary);
  border-radius: 12px;
  border: 1px solid var(--color-border);
}

.prompt-type-category-container {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 8px;
  color: white; /* 新增字体颜色设置 */
}
.prompt-type-item-container {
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
.prompt-type-item-container.active {
  background-color: var(--color-nju);
  color: white;
  border: 1px solid var(--color-nju);
}

</style>