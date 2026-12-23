// Data Parser Utility - RAW MODE (No Sanitization)

function parseData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid data format');
  }
  
  const parsed = {
    ...data,
    timestamp: data.timestamp || new Date().toISOString(),
    metadata: {
      receivedAt: new Date().toISOString(),
      version: '2.0-RAW'
    }
  };
  
  validateByType(parsed);
  
  return parsed;
}

function validateByType(data) {
  const { type } = data;
  // Minimal validation to ensure basic structure
  if (!data.site) {
    console.warn('Data missing site name, marking as unknown');
    data.site = 'unknown';
  }
}

module.exports = {
  parseData,
  validateByType
};