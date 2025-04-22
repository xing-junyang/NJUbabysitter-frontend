import axios from "./interceptor";

/**
 * 指标 API 服务
 * 处理 Prompt 评估平台中与指标管理相关的所有 API 调用
 */
const metric = {
    /**
     * 创建新的自定义指标
     *
     * @param {Object} metricData - 要创建的指标数据
     * @param {string} metricData.name - 指标名称
     * @param {string[]} metricData.applicable_prompt_type - 此指标适用的 prompt 类型
     * @param {Object} metricData.config - 指标配置
     * @param {Object[]} metricData.config.dimensions - 评估维度
     * @param {Object} metricData.config.thresholds - 警告和严重阈值
     * @returns {Promise<Object>} 创建的指标数据及成功状态
     */
    createMetric: (metricData) => {
        return axios.post('/api/metrics/', {
            name: metricData.name,
            metric_type: 'user_created',
            applicable_prompt_type: metricData.applicable_prompt_type,
            config: {
                dimensions: metricData.config.dimensions.map(dim => ({
                    name: dim.name,
                    weight: dim.weight,
                    evaluation_rules: [],
                    description: dim.description || ''
                })),
                thresholds: metricData.config.thresholds
            }
        });
    },

    /**
     * 获取所有可用的 prompt 类型（按分组分类）
     *
     * @returns {Promise<Object>} 包含按类别分组的 prompt 类型的对象 （text，chat等）
     */
    getPromptTypes: () => {
        return axios.get('/api/metrics/types');
    },

    /**
     * 获取特定类型的指标
     *
     * @param {string} [type] - 要筛选的指标类型（例如：text，chat等）
     * @returns {Promise<Object>} 符合指定类型的指标列表
     */
    getMetricsByType: (type) => {
        return axios.get('/api/metrics/byType', {
            params: { type }
        });
    }
};

export default metric;