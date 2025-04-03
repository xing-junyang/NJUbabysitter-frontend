import axios from "axios";

// interceptors

axios.interceptors.request.use(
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

axios.interceptors.response.use(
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

// 设置baseUrl
axios.defaults.baseURL = "http://localhost:8080";

export default axios;