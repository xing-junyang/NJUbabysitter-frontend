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