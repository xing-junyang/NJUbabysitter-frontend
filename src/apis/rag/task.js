import axios from "./interceptor";

/**
 * 任务管理API
 */
const task = {
    /**
     * 创建新的RAG应用评估任务
     * @param {Object} taskData - 任务数据
     * @param {string} taskData.name - 任务名称
     * @param {string} taskData.description - 任务描述
     * @param {string} [taskData.status="进行中"] - 任务状态
     * @param {Object} taskData.metrics - 评估指标
     * @returns {Promise} 创建的任务详情
     */
    createTask(taskData) {
        return axios.post("/api/tasks", taskData);
    },

    /**
     * 获取所有评估任务的列表
     * @param {Object} [params] - 查询参数
     * @param {number} [params.page=1] - 页码
     * @param {number} [params.per_page=10] - 每页数量
     * @returns {Promise} 任务列表，包含分页信息
     */
    getTaskList(params = { page: 1, per_page: 10 }) {
        return axios.get("/api/tasks", { params });
    },

    /**
     * 获取特定任务的详细信息
     * @param {number} taskId - 任务ID
     * @returns {Promise} 任务详情
     */
    getTaskDetail(taskId) {
        return axios.get(`/api/tasks/${taskId}`);
    },

    /**
     * 更新特定任务的信息
     * @param {number} taskId - 任务ID
     * @param {Object} taskData - 更新的任务数据
     * @param {string} [taskData.name] - 更新后的任务名称
     * @param {string} [taskData.description] - 更新后的任务描述
     * @param {string} [taskData.status] - 更新后的任务状态
     * @returns {Promise} 更新后的任务详情
     */
    updateTask(taskId, taskData) {
        return axios.put(`/api/tasks/${taskId}`, taskData);
    },

    /**
     * 删除特定任务及其所有相关评估
     * @param {number} taskId - 任务ID
     * @returns {Promise} 删除结果信息
     */
    deleteTask(taskId) {
        return axios.delete(`/api/tasks/${taskId}`);
    }
};

export default task;