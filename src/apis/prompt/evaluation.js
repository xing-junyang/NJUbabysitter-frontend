import axios from "./interceptor";

const evaluation = {

    /**
     * 在特定任务下创建新的评估轮次
     * @param evaluationData
     * @param {string} evaluationData.task_id - 任务ID
     * @param {string} evaluationData.prompt - 评估提示
     */
    createEvaluation(evaluationData){
        return axios.post("/api/evaluations/", evaluationData);
    },

    /**
     * 获取特定任务下的所有评估轮次
     * @param {number} taskId - 任务ID
     * @returns {Promise} 评估轮次列表
     */
    getEvaluationList(taskId) {
        return axios.get(`/api/evaluations/tasks/${taskId}`);
    },

    /**
     * 获取特定评估轮次的详细信息
     * @param evalId
     * @returns {Promise<axios.AxiosResponse<any>>}
     */
    getEvaluationResults(evalId) {
        return axios.get(`/api/evaluations/${evalId}`);
    },


    /**
     * 获取任务维度详情数据
     * @param {string} taskId - 任务ID
     * @param {Object} [options] - 可选参数
     * @param {number} [options.round] - 评估轮次编号
     * @param {string} [options.type='image'] - 返回类型(image/json)
     * @param {boolean} [options.base64=false] - 是否返回base64编码
     * @returns {Promise} 包含维度详情数据的响应
     */
    getDimensionDetails(taskId, options = {}) {
        const params = {
            round: options.round,
            type: options.type || 'image',
            base64: options.base64 || false
        };
        return axios.get(`/api/visualizations/tasks/${taskId}/dimension-details`, {
            params,
            paramsSerializer: params => {
                return Object.entries(params)
                    .map(([key, value]) => `${key}=${value}`)
                    .join('&');
            }
        });
    },

    /**
     * 获取任务指标趋势数据
     * @param {string} taskId - 任务ID
     * @param {Object} [options] - 可选参数
     * @param {string} [options.type='image'] - 返回类型(image/json)
     * @param {boolean} [options.base64=false] - 是否返回base64编码
     * @returns {Promise} 包含趋势数据的响应
     */
    getMetricsTrend(taskId, options = {}) {
        const params = {
            type: options.type || 'image',
            base64: options.base64 || false
        };
        return axios.get(`/api/visualizations/tasks/${taskId}/metrics-trend`, { params });
    },

    /**
     * 获取任务指标概览数据
     * @param {string} taskId - 任务ID
     * @param {Object} [options] - 可选参数
     * @param {string} [options.type='image'] - 返回类型(image/json)
     * @param {boolean} [options.base64=false] - 是否返回base64编码
     * @returns {Promise} 包含概览数据的响应
     */
    getMetricsOverview(taskId, options = {}) {
        const params = {
            type: options.type || 'image',
            base64: options.base64 || false
        };
        return axios.get(`/api/visualizations/tasks/${taskId}/metrics-overview`, { params });
    },


    /**
     * 获取任务轮次对比数据
     * @param {string} taskId - 任务ID
     * @param {Object} options - 必选参数
     * @param {number} options.round1 - 第一个轮次编号
     * @param {number} options.round2 - 第二个轮次编号
     * @param {string} [options.type='image'] - 返回类型(image/json)
     * @param {boolean} [options.base64=false] - 是否返回base64编码
     * @returns {Promise} 包含轮次对比数据的响应
     */
    getRoundComparison(taskId, options) {
        const params = {
            round1: options.round1,
            round2: options.round2,
            type: options.type || 'image',
            base64: options.base64 || false
        };
        return axios.get(`/api/visualizations/tasks/${taskId}/comparison`, { params });
    }


}

export default evaluation;