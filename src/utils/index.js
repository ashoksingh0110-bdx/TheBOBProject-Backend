
export const generateCacheKey = (req) => {
    let baseUrl = req.originalUrl.split('?')[0];
    baseUrl = baseUrl.replace(/^\/+|\/+$/g, '').replace(/\//g, ':');
    const params = req.query;

    const sortedParams = Object.keys(params)
        .sort()
        .map(key => `${key}:${params[key]}`)
        .join(':');

    return sortedParams ? `${baseUrl}:${sortedParams}` : baseUrl;
};




