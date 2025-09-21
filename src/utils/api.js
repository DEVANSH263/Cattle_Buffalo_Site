import axios from 'axios';
import config from '../config';

// Create axios instance with default config
const api = axios.create({
  baseURL: config.API_BASE_URL,
  timeout: 30000, // 30 seconds
  headers: {
    'Accept': 'application/json',
  },
});

// Format file size for display
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Validate file before upload
export const validateFile = (file) => {
  if (!file) {
    throw new Error('No file selected');
  }
  
  if (file.size > config.UPLOAD.MAX_SIZE) {
    throw new Error(`File size too large. Maximum size is ${formatFileSize(config.UPLOAD.MAX_SIZE)}`);
  }
  
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Please upload a JPG, PNG, or GIF image.');
  }
  
  return true;
};

// Main function to analyze cattle/buffalo image
export const analyzeImage = async (file, options = {}) => {
  try {
    // Validate file
    validateFile(file);
    
    // Prepare form data
    const formData = new FormData();
    formData.append('file', file);
    
    // Add optional parameters with defaults
    const params = {
      yolo_conf: 0.25,
      T_species: 1,
      SP_CONF_T: 0.7,
      SP_MAX_ENT: 1.3,
      SP_MARGIN: 0.12,
      T_breed: 1.2,
      BR_CONF_T: 0.6,
      BR_MAX_ENT: 1.6,
      skip_species_pre: true,
      skip_breed_pre: true,
      auto_thresh: true,
      allow_flip: false,
      flip_margin: 0.1,
      return_annotated_image: true,
      ...options
    };
    
    // Append parameters to form data
    Object.entries(params).forEach(([key, value]) => {
      formData.append(key, value);
    });
    
    console.log('Sending request to:', config.API_BASE_URL + config.ENDPOINTS.DETECT);
    
    // Make API request
    const response = await api.post(config.ENDPOINTS.DETECT, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    console.log('API Response:', response.data);
    
    return {
      success: true,
      data: response.data,
    };
    
  } catch (error) {
    console.error('API Error:', error);
    
    let errorMessage = config.ERROR.ANALYSIS_FAILED;
    
    if (error.response) {
      // Server responded with error status
      if (error.response.data?.detail) {
        // FastAPI validation error format
        errorMessage = Array.isArray(error.response.data.detail) 
          ? error.response.data.detail.map(err => err.msg).join(', ')
          : error.response.data.detail;
      } else if (error.response.data?.message) {
        errorMessage = error.response.data.message;
      } else {
        errorMessage = `Server error: ${error.response.status}`;
      }
    } else if (error.request) {
      // Network error
      errorMessage = config.ERROR.NETWORK_ERROR;
    } else {
      // Other error (validation, etc.)
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
};

// Health check function
export const checkHealth = async () => {
  try {
    const response = await api.get(config.ENDPOINTS.HEALTH);
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    throw new Error('Service unavailable');
  }
};

// Test CORS
export const testCors = async () => {
  try {
    const response = await api.get(config.ENDPOINTS.CORS_TEST);
    return response.data;
  } catch (error) {
    console.error('CORS test failed:', error);
    throw new Error('CORS not configured properly');
  }
};