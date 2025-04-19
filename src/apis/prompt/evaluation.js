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
    }
}

export default evaluation;