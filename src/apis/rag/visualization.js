import axios from "./interceptor";

/**
 * 可视化API
 */
const visualization = {
    /**
     * 获取任务内多轮评估的指标变化趋势数据
     * @param {number} taskId - 任务ID
     * @param {boolean} [refresh=false] - 是否强制刷新数据
     * @returns {Promise} 指标变化趋势数据
     */
    getTrendData(taskId, refresh = false) {
        return axios.get(`/api/tasks/${taskId}/visualization/trend`, {
            params: { refresh }
        });
    },

    /**
     * 获取单个评估的雷达图数据
     * @param {number} evalId - 评估ID
     * @returns {Promise} 雷达图数据
     */
    getRadarData(evalId) {
        return axios.get(`/api/evaluations/${evalId}/visualization/radar`);
    },

    /**
     * 获取任务内指标相关性热力图数据
     * @param {number} taskId - 任务ID
     * @returns {Promise} 热力图数据
     */
    getHeatmapData(taskId) {
        return axios.get(`/api/tasks/${taskId}/visualization/heatmap`);
    },

    /**
     * 获取任务内多轮评估的比较数据
     * @param {number} taskId - 任务ID
     * @param {number[]} evalIds - 要比较的评估ID列表
     * @returns {Promise} 评估比较数据
     */
    getComparisonData(taskId, evalIds) {
        return axios.get(`/api/tasks/${taskId}/comparison`, {
            params: { eval_ids: evalIds.join(",") }
        });
    }
};

export default visualization;