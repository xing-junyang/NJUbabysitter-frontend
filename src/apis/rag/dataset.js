import axios from "./interceptor";

/**
 * 数据集管理API
 */
const dataset = {
    /**
     * 上传新的测试数据集
     * @param {FormData} formData - 包含数据集文件和元数据的表单数据
     * @param {File} formData.file - 数据集文件（支持json, csv, jsonl, txt格式）
     * @param {string} formData.name - 数据集名称
     * @param {string} [formData.description] - 数据集描述
     * @param {string} [formData.cloud_storage_id] - 云存储ID
     * @param {string} [formData.cloud_storage_url] - 云存储URL
     * @returns {Promise} 上传的数据集详情
     */
    uploadDataset(formData) {
        return axios.post("/api/datasets", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
    },

    /**
     * 获取所有数据集的列表
     * @param {Object} [params] - 查询参数
     * @param {number} [params.page=1] - 页码
     * @param {number} [params.per_page=10] - 每页数量
     * @returns {Promise} 数据集列表，包含分页信息
     */
    getDatasetList(params = { page: 1, per_page: 10 }) {
        return axios.get("/api/datasets", { params });
    },

    /**
     * 获取特定数据集的详细信息
     * @param {number} datasetId - 数据集ID
     * @returns {Promise} 数据集详情
     */
    getDatasetDetail(datasetId) {
        return axios.get(`/api/datasets/${datasetId}`);
    },

    /**
     * 更新特定数据集的信息，可选择上传新文件
     * @param {number} datasetId - 数据集ID
     * @param {FormData} formData - 包含更新数据的表单数据
     * @param {File} [formData.file] - 新的数据集文件
     * @param {string} [formData.name] - 新的数据集名称
     * @param {string} [formData.description] - 新的数据集描述
     * @param {string} [formData.cloud_storage_id] - 新的云存储ID
     * @param {string} [formData.cloud_storage_url] - 新的云存储URL
     * @returns {Promise} 更新后的数据集详情
     */
    updateDataset(datasetId, formData) {
        return axios.put(`/api/datasets/${datasetId}`, formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        });
    },

    /**
     * 删除特定数据集及其文件
     * @param {number} datasetId - 数据集ID
     * @returns {Promise} 删除结果信息
     */
    deleteDataset(datasetId) {
        return axios.delete(`/api/datasets/${datasetId}`);
    }
};

export default dataset;