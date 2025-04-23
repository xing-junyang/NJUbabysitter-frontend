import {produceNewInterceptor} from "@/apis/interceptorFactory";

// TODO: 设置 prompt baseUrl
const baseURL = "http://localhost:5001";

const api = produceNewInterceptor(baseURL)

export default api;