import React, { useState, useRef } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Snackbar,
  Chip,
  Paper,
  LinearProgress,
} from '@mui/material';
import {
  CloudUpload as CloudUploadIcon,
  Psychology as PsychologyIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  PhotoCamera as PhotoCameraIcon,
} from '@mui/icons-material';
import Webcam from 'react-webcam';
import { formatFileSize } from '../utils/api';
import config from '../config';

const NormalTheme = ({ 
  selectedImage, 
  setSelectedImage, 
  previewUrl, 
  setPreviewUrl, 
  isProcessing, 
  results, 
  error, 
  annotatedImageBase64,
  snackbar, 
  onAnalyze, 
  onReset, 
  onCloseSnackbar 
}) => {
  const webcamRef = useRef(null);
  const [showWebcam, setShowWebcam] = useState(false);

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const captureFromWebcam = () => {
    const screenshot = webcamRef.current.getScreenshot();
    fetch(screenshot)
      .then(res => res.blob())
      .then(blob => {
        const webcamFile = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        setSelectedImage(webcamFile);
        setPreviewUrl(screenshot);
      });
  };

  const renderResults = () => {
    if (!results || !Array.isArray(results) || results.length === 0) {
      return <Typography>No animals detected in the image.</Typography>;
    }

    return results.map((result, index) => (
      <Paper key={index} elevation={2} sx={{ p: 3, mb: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <Typography variant="h6" gutterBottom color="primary">
              Detection #{index + 1}
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip 
                label={result.label} 
                color="primary" 
                size="large" 
                sx={{ fontSize: '1.1rem', fontWeight: 'bold' }}
              />
            </Box>
            <Typography variant="body1" gutterBottom>
              <strong>Overall Confidence:</strong> {(result.conf * 100).toFixed(1)}%
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Species Confidence:</strong> {(result.species_conf * 100).toFixed(1)}%
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Breed Confidence:</strong> {(result.breed_conf * 100).toFixed(1)}%
            </Typography>
            <Typography variant="body1" gutterBottom>
              <strong>Top Breed:</strong> {result.breed_top}
            </Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle1" gutterBottom>
              <strong>Species Probabilities:</strong>
            </Typography>
            {Object.entries(result.species_probs || {}).map(([species, prob]) => (
              <Box key={species} sx={{ mb: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                    {species}
                  </Typography>
                  <Typography variant="body2">
                    {(prob * 100).toFixed(2)}%
                  </Typography>
                </Box>
                <LinearProgress 
                  variant="determinate" 
                  value={prob * 100} 
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            ))}
            {result.xyxy && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                <strong>Bounding Box:</strong> [{result.xyxy.join(', ')}]
              </Typography>
            )}
          </Grid>
        </Grid>
      </Paper>
    ));
  };

  return (
    <Container maxWidth="lg">
      <Box textAlign="center" mb={6}>
        <Typography variant="h3" gutterBottom color="primary">
          Cattle & Buffalo Classifier
        </Typography>
        <Typography variant="h6" color="text.secondary">
          AI-powered livestock detection and breed identification
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Upload & Webcam Section */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                <CloudUploadIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Upload or Capture Image
              </Typography>

              {/* Upload Box */}
              <Box
                onClick={() => document.getElementById('image-input').click()}
                sx={{
                  border: '2px dashed',
                  borderColor: 'primary.main',
                  p: 4,
                  textAlign: 'center',
                  cursor: 'pointer',
                  bgcolor: '#f8f9fa',
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    bgcolor: '#e3f2fd',
                    transform: 'translateY(-2px)',
                  },
                }}
              >
                <input
                  id="image-input"
                  type="file"
                  accept={config.UPLOAD.ACCEPT}
                  onChange={handleImageSelect}
                  style={{ display: 'none' }}
                />
                <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  Click to upload an image
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Supports JPG, PNG, GIF (max {formatFileSize(config.UPLOAD.MAX_SIZE)})
                </Typography>
              </Box>

              {/* Webcam Section */}
              <Box mt={3} textAlign="center">
                <Button
                  variant="outlined"
                  onClick={() => setShowWebcam(!showWebcam)}
                  startIcon={<PhotoCameraIcon />}
                  sx={{ mb: 2 }}
                >
                  {showWebcam ? 'Hide Camera' : 'Use Camera'}
                </Button>

                {showWebcam && (
                  <Box>
                    <Paper elevation={2} sx={{ p: 2, display: 'inline-block' }}>
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        width={320}
                        style={{ borderRadius: '8px' }}
                      />
                    </Paper>
                    <Box mt={2}>
                      <Button
                        onClick={captureFromWebcam}
                        variant="contained"
                        startIcon={<PhotoCameraIcon />}
                      >
                        Capture Photo
                      </Button>
                    </Box>
                  </Box>
                )}
              </Box>

              {/* Image Preview */}
              {previewUrl && (
                <Box textAlign="center" mt={3}>
                  <Paper elevation={2} sx={{ p: 2, display: 'inline-block' }}>
                    <img
                      src={previewUrl}
                      alt="Preview"
                      style={{ 
                        maxWidth: '100%', 
                        maxHeight: 300, 
                        borderRadius: '8px' 
                      }}
                    />
                  </Paper>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {selectedImage?.name || 'Captured Image'}
                    {selectedImage?.size && ` (${formatFileSize(selectedImage.size)})`}
                  </Typography>
                </Box>
              )}

              {/* Action Buttons */}
              <Box mt={3} display="flex" gap={2} justifyContent="center">
                <Button
                  variant="contained"
                  onClick={onAnalyze}
                  disabled={!selectedImage || isProcessing}
                  startIcon={isProcessing ? <CircularProgress size={20} /> : <PsychologyIcon />}
                  size="large"
                >
                  {isProcessing ? 'Analyzing...' : 'Analyze Image'}
                </Button>
                <Button 
                  variant="outlined" 
                  onClick={onReset} 
                  disabled={isProcessing} 
                  startIcon={<RefreshIcon />}
                  size="large"
                >
                  Reset
                </Button>
              </Box>

              {/* Error Display */}
              {error && (
                <Alert severity="error" sx={{ mt: 3 }}>
                  <ErrorIcon sx={{ mr: 1 }} /> {error}
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Results Section */}
        <Grid item xs={12} md={6}>
          <Card elevation={3}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                <VisibilityIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                Analysis Results
              </Typography>

              {isProcessing ? (
                <Box textAlign="center" py={6}>
                  <CircularProgress size={60} />
                  <Typography variant="h6" sx={{ mt: 2 }}>
                    Processing image...
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Please wait while we analyze your image
                  </Typography>
                </Box>
              ) : results ? (
                <Box>
                  {renderResults()}
                  
                  {/* Annotated Image */}
                  {annotatedImageBase64 && (
                    <Box textAlign="center" mt={3}>
                      <Typography variant="h6" gutterBottom>
                        Annotated Image
                      </Typography>
                      <Paper elevation={2} sx={{ p: 2, display: 'inline-block' }}>
                        <img
                          src={`data:image/jpeg;base64,${annotatedImageBase64}`}
                          alt="Annotated result"
                          style={{ 
                            maxWidth: '100%', 
                            maxHeight: 400, 
                            borderRadius: '8px' 
                          }}
                        />
                      </Paper>
                    </Box>
                  )}
                </Box>
              ) : (
                <Box textAlign="center" py={6}>
                  <VisibilityIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary">
                    No results yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Upload or capture an image to begin analysis
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={onCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={onCloseSnackbar}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
          icon={snackbar.severity === 'success' ? <CheckCircleIcon /> : <ErrorIcon />}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default NormalTheme;