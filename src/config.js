const config = {
  API_BASE_URL: 'https://cattle-classifier-667306373563.europe-west1.run.app',
  ENDPOINTS: {
    DETECT: '/detect',
    HEALTH: '/health',
    CORS_TEST: '/cors-test'
  },
  UPLOAD: {
    ACCEPT: 'image/jpeg,image/jpg,image/png,image/gif',
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
  },
  SUCCESS: {
    ANALYSIS_SUCCESS: 'Analysis completed successfully!',
    UPLOAD_SUCCESS: 'Image uploaded successfully!',
  },
  ERROR: {
    UPLOAD_FAILED: 'Failed to upload image',
    ANALYSIS_FAILED: 'Failed to analyze image',
    NETWORK_ERROR: 'Network error occurred',
    FILE_TOO_LARGE: 'File size too large',
    INVALID_FILE: 'Invalid file type',
  },
  POKEMON_STYLE: {
    CATCHING_PHRASES: [
      "Scanning for cattle...",
      "Detecting livestock...",
      "Analyzing creature...",
      "Identifying species...",
      "Catching cattle data..."
    ],
    SUCCESS_PHRASES: [
      "Cattle caught!",
      "Species identified!",
      "Livestock detected!",
      "Analysis complete!"
    ]
  }
};

export default config;