import {produceNewInterceptor} from "@/apis/interceptorFactory";

// TODO: 设置 rag baseUrl
const baseURL = "http://localhost:8080";

const api = produceNewInterceptor(baseURL)

export default api;