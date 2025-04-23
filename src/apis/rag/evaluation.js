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
     * @returns {Promise} 创建的评估详情
     */
    createEvaluation(taskId, evaluationData) {
        return axios.post(`/api/tasks/${taskId}/evaluations`, evaluationData);
    },

    /**
     * 获取特定任务下的所有评估轮次
     * @param {number} taskId - 任务ID
     * @returns {Promise} 包含items数组和total总数的对象
     * @example
     * {
     *   items: [评估对象数组],
     *   total: 总数
     * }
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
    },

    /**
     * 获取特定任务评估趋势可视化数据
     * @param {number} taskId - 任务ID
     * @param {Object} [params] - 查询参数
     * @param {boolean} [params.data_only] - 是否只返回数据不返回图表
     * @returns {Promise} 趋势可视化数据
     */
    getEvaluationTrend(taskId, params) {
        return axios.get(`/api/tasks/${taskId}/visualization/trend`, { params });
    },

    /**
     * 获取特定评估轮次的雷达图数据
     * @param {number} evalId - 评估ID
     * @param {Object} [params] - 查询参数
     * @param {boolean} [params.data_only] - 是否只返回数据不返回图表
     * @returns {Promise} 雷达图数据
     */
    getEvaluationRadar(evalId, params) {
        return axios.get(`/api/evaluations/${evalId}/visualization/radar`, { params });
    },

    /**
     * 获取任务内指标相关性热力图数据
     * @param {number} taskId - 任务ID
     * @param {Object} [params] - 查询参数
     * @param {boolean} [params.data_only] - 是否只返回数据不返回图表
     * @returns {Promise} 热力图数据
     */
    getEvaluationHeatmap(taskId, params) {
        return axios.get(`/api/tasks/${taskId}/visualization/heatmap`, { params });
    },

    /**
     * 获取特定任务下多轮评估的比较数据
     * @param {number} taskId - 任务ID
     * @param {Object} params - 查询参数
     * @param {string} params.eval_ids - 要比较的评估ID列表，以逗号分隔
     * @param {boolean} [params.data_only] - 是否只返回数据不返回图表
     * @returns {Promise} 评估比较数据
     */
    getEvaluationComparison(taskId, params) {
        return axios.get(`/api/tasks/${taskId}/comparison`, { params });
    },

    /**
     * 根据数据动态生成可视化图像
     * @param {string} imageType - 图像类型 (如 'radar', 'bar', 'line')
     * @param {Object} data - 生成图像所需数据
     * @param {string} data.title - 图像标题
     * @param {Array<string>} data.metrics - 指标名称数组
     * @param {Array<number>} data.values - 指标值数组
     * @returns {Promise} 包含base64编码图像数据的Promise
     */
    generateVisualizationImage(imageType, data) {
        return axios.get(`/api/visualization/image/${imageType}`, { data });
    }
};

export default evaluation;