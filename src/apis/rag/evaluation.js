import axios from "./interceptor";

/**
 * 评估管理API
 */
const evaluation = {
    /**
     * 在特定任务下创建新的评估轮次
     * @param {number} taskId - 任务ID
     * @param {Object} evaluationData - 评估数据
     * @param {string} evaluationData.name - 评估名称
     * @param {string} evaluationData.description - 评估描述
     * @param {number} [evaluationData.dataset_id] - 关联的数据集ID
     * @param {Object} [evaluationData.config] - 评估配置
     * @returns {Promise} 创建的评估详情
     */
    createEvaluation(taskId, evaluationData) {
        return axios.post(`/api/tasks/${taskId}/evaluations`, evaluationData);
    },

    /**
     * 获取特定任务下的所有评估轮次
     * @param {number} taskId - 任务ID
     * @returns {Promise} 评估轮次列表
     */
    getEvaluationList(taskId) {
        return axios.get(`/api/tasks/${taskId}/evaluations`);
    },

    /**
     * 获取特定评估轮次的详细信息
     * @param {number} evalId - 评估ID
     * @returns {Promise} 评估详情
     */
    getEvaluationDetail(evalId) {
        return axios.get(`/api/evaluations/${evalId}`);
    },

    /**
     * 更新特定评估轮次的信息
     * @param {number} evalId - 评估ID
     * @param {Object} evaluationData - 更新的评估数据
     * @param {string} [evaluationData.name] - 更新后的评估名称
     * @param {string} [evaluationData.description] - 更新后的评估描述
     * @param {string} [evaluationData.status] - 更新后的评估状态
     * @param {Object} [evaluationData.config] - 更新后的评估配置
     * @returns {Promise} 更新后的评估详情
     */
    updateEvaluation(evalId, evaluationData) {
        return axios.put(`/api/evaluations/${evalId}`, evaluationData);
    },

    /**
     * 删除特定评估轮次及其所有结果
     * @param {number} evalId - 评估ID
     * @returns {Promise} 删除结果信息
     */
    deleteEvaluation(evalId) {
        return axios.delete(`/api/evaluations/${evalId}`);
    },

    /**
     * 启动特定评估轮次的评估过程
     * @param {number} evalId - 评估ID
     * @returns {Promise} 启动结果信息
     */
    runEvaluation(evalId) {
        return axios.post(`/api/evaluations/${evalId}/run`);
    },

    /**
     * 获取特定评估轮次的当前状态
     * @param {number} evalId - 评估ID
     * @returns {Promise} 评估状态信息
     */
    getEvaluationStatus(evalId) {
        return axios.get(`/api/evaluations/${evalId}/status`);
    },

    /**
     * 获取特定评估轮次的评估结果
     * @param {number} evalId - 评估ID
     * @returns {Promise} 评估结果详情
     */
    getEvaluationResults(evalId) {
        return axios.get(`/api/evaluations/${evalId}/results`);
    }
};

export default evaluation;