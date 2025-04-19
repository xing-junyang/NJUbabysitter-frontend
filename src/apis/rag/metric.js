import axios from "./interceptor";

const metric = {
    getAvailableMetrics() {
        return axios.get("/api/metrics");
    }
}

export default metric;