export function parseFileType(fileFormat) {
    if (fileFormat === 'json') {
        return 'JavaScript 对象表示法（JSON）';
    } else if (fileFormat === 'csv') {
        return '逗号分隔值（CSV）';
    } else if (fileFormat === 'xml') {
        return '可扩展标记语言（XML）';
    } else if (fileFormat === 'txt') {
        return '纯文本文件（TXT）';
    } else {
        return '未知格式';
    }
}

export function categorizeMetric(metrics) {
    const arrangedMetrics = [];
    for (const metricKey of Object.keys(metrics)) {
        const metric = metrics[metricKey];
        const category = metrics[metricKey].category;
        if(arrangedMetrics.find((item) => {return category === item.name})){
            const targetCategory = arrangedMetrics.find((item) => {return category === item.name})
            targetCategory.metrics.push({
                name: metricKey,
                metric: metric
            })
        }else{
            arrangedMetrics.push({
                name: category,
                metrics: [{
                    name: metricKey,
                    metric: metric
                }]
            })
        }
    }
    return arrangedMetrics;
}

export const formatDate = (dateString) => {
    if (!dateString) return '未知时间';
    const date = new Date(dateString);
    return date.toLocaleString();
};