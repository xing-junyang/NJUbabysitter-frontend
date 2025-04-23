import {produceNewInterceptor} from "@/apis/interceptorFactory";

// TODO: 设置 rag baseUrl
const baseURL = "http://localhost:5000";

const api = produceNewInterceptor(baseURL)

export default api;