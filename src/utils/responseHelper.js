/**
 * Deep convert object keys to camelCase and map _id to id
 */
const toCamelCase = (obj) => {
  if (Array.isArray(obj)) {
    return obj.map(v => toCamelCase(v));
  } else if (obj !== null && obj !== undefined && typeof obj === 'object' && obj.constructor === Object) {
    return Object.keys(obj).reduce((result, key) => {
      let value = obj[key];
      
      // Deep convert nested objects/arrays
      if (typeof value === 'object' && value !== null) {
        value = toCamelCase(value);
      }

      // Map _id to id
      let newKey = key === '_id' ? 'id' : key.replace(/(_\w)/g, k => k[1].toUpperCase());
      
      return {
        ...result,
        [newKey]: value,
      };
    }, {});
  }
  return obj;
};

/**
 * Success Response Envelope
 */
const successResponse = (res, message, data = null, meta = null, statusCode = 200) => {
  const response = {
    success: true,
    code: statusCode,
    message,
    data: toCamelCase(data),
    timestamp: Math.floor(Date.now() / 1000)
  };

  if (meta) {
    response.meta = toCamelCase(meta);
  }

  return res.status(statusCode).json(response);
};

/**
 * Error Response Envelope
 */
const errorResponse = (res, message, statusCode = 400, errors = null, requestId = null) => {
  return res.status(statusCode).json({
    success: false,
    code: statusCode,
    message,
    data: null,
    errors: toCamelCase(errors),
    requestId,
    timestamp: Math.floor(Date.now() / 1000)
  });
};

module.exports = {
  successResponse,
  errorResponse,
  toCamelCase
};
