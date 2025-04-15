import axios from "axios";

export function produceNewInterceptor(baseurl){
    const api = axios.create()

    api.interceptors.request.use(
        (config) => {
            if (localStorage.getItem("token")) {
                config.headers.Authorization = "Bearer " + localStorage.getItem("token");
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    api.interceptors.response.use(
        (response) => {
            return response;
        },
        (error) => {
            if (error.response) {
                const data = error.response.data;
                console.error("请求发生错误，错误描述：" + data.error + " (" + data.code + ")");
            }
            return Promise.reject(error);
        }
    );

    api.defaults.baseURL = baseurl;

    return api;
}