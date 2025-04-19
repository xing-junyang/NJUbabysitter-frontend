import axios from "./interceptor";

const evaluation = {

    /**
     * 在特定任务下创建新的评估轮次
     * @param evaluationData
     * @param {string} evaluationData.task_id - 任务ID
     * @param {string} evaluationData.prompt - 评估提示
     */
    createEvaluation(evaluationData){
        return axios.post("/api/evaluations", evaluationData);
    }
}

export default evaluation;