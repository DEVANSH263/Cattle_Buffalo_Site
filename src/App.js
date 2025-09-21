import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Fab,
  Tooltip,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Pets as PetsIcon,
  Computer as ComputerIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';

import NormalTheme from './components/NormalTheme';
import PokedexTheme from './components/PokedexTheme';
import { analyzeImage, formatFileSize } from './utils/api';
import config from './config';

const normalTheme = createTheme({
  palette: {
    primary: { main: '#2196f3' },
    secondary: { main: '#ff9800' },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 12,
  },
});

const pokedexTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#00d4ff' },
    secondary: { main: '#ff0080' },
    background: {
      default: '#1a1a2e',
      paper: '#2a2a2a',
    },
  },
  typography: {
    fontFamily: '"Orbitron", "Roboto", monospace',
  },
  shape: {
    borderRadius: 8,
  },
});

function App() {
  // Theme state
  const [isPokedexMode, setIsPokedexMode] = useState(() => {
    const saved = localStorage.getItem('cattle-classifier-theme');
    return saved === 'pokedex';
  });

  // Image and processing state
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [annotatedImageBase64, setAnnotatedImageBase64] = useState(null);

  // Snackbar state
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: '', 
    severity: 'info' 
  });

  // Save theme preference to localStorage
  useEffect(() => {
    localStorage.setItem('cattle-classifier-theme', isPokedexMode ? 'pokedex' : 'normal');
  }, [isPokedexMode]);

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const resetState = () => {
    setResults(null);
    setError(null);
    setAnnotatedImageBase64(null);
  };

  const handleAnalyze = async () => {
    if (!selectedImage) {
      showSnackbar('Please select an image first', 'warning');
      return;
    }

    setIsProcessing(true);
    resetState();

    try {
      // Add a small delay for better UX in Pokédex mode
      if (isPokedexMode) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const result = await analyzeImage(selectedImage);
      
      if (result.success && result.data) {
        setResults(result.data.results || []);
        setAnnotatedImageBase64(result.data.annotated_image_base64);
        
        const message = isPokedexMode 
          ? config.POKEMON_STYLE.SUCCESS_PHRASES[Math.floor(Math.random() * config.POKEMON_STYLE.SUCCESS_PHRASES.length)]
          : config.SUCCESS.ANALYSIS_SUCCESS;
        
        showSnackbar(message, 'success');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (err) {
      const errorMessage = err.message || config.ERROR.ANALYSIS_FAILED;
      setError(errorMessage);
      showSnackbar(errorMessage, 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setSelectedImage(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    resetState();
    showSnackbar('Reset complete', 'info');
  };

  const showSnackbar = (message, severity = 'info') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const toggleTheme = () => {
    setIsPokedexMode(!isPokedexMode);
    const newTheme = !isPokedexMode ? 'Pokédex' : 'Normal';
    showSnackbar(`Switched to ${newTheme} mode`, 'info');
  };

  const currentTheme = isPokedexMode ? pokedexTheme : normalTheme;

  return (
    <ThemeProvider theme={currentTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', py: 4 }}>
        {isPokedexMode ? (
          <PokedexTheme
            selectedImage={selectedImage}
            setSelectedImage={setSelectedImage}
            previewUrl={previewUrl}
            setPreviewUrl={setPreviewUrl}
            isProcessing={isProcessing}
            results={results}
            error={error}
            annotatedImageBase64={annotatedImageBase64}
            onAnalyze={handleAnalyze}
            onReset={handleReset}
          />
        ) : (
          <NormalTheme
            selectedImage={selectedImage}
            setSelectedImage={setSelectedImage}
            previewUrl={previewUrl}
            setPreviewUrl={setPreviewUrl}
            isProcessing={isProcessing}
            results={results}
            error={error}
            annotatedImageBase64={annotatedImageBase64}
            snackbar={snackbar}
            onAnalyze={handleAnalyze}
            onReset={handleReset}
            onCloseSnackbar={handleCloseSnackbar}
          />
        )}

        {/* Theme Toggle Button */}
        <Tooltip 
          title={`Switch to ${isPokedexMode ? 'Normal' : 'Pokédex'} Mode`}
          placement="left"
        >
          <Fab
            onClick={toggleTheme}
            sx={{
              position: 'fixed',
              bottom: 24,
              right: 24,
              bgcolor: isPokedexMode ? '#00d4ff' : '#2196f3',
              color: isPokedexMode ? '#1a1a2e' : '#ffffff',
              '&:hover': {
                bgcolor: isPokedexMode ? '#00b8e6' : '#1976d2',
                transform: 'scale(1.1)',
              },
              transition: 'all 0.3s ease',
              zIndex: 1000,
            }}
          >
            {isPokedexMode ? <ComputerIcon /> : <PetsIcon />}
          </Fab>
        </Tooltip>

        {/* Snackbar for Pokédex mode (Normal mode has its own) */}
        {isPokedexMode && (
          <Snackbar
            open={snackbar.open}
            autoHideDuration={5000}
            onClose={handleCloseSnackbar}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          >
            <Alert
              onClose={handleCloseSnackbar}
              severity={snackbar.severity}
              sx={{ 
                width: '100%',
                bgcolor: snackbar.severity === 'success' ? '#004d40' : 
                         snackbar.severity === 'error' ? '#b71c1c' : '#263238',
                color: '#ffffff',
                fontFamily: 'Orbitron, monospace',
                border: '1px solid #00d4ff',
              }}
              icon={snackbar.severity === 'success' ? <CheckCircleIcon /> : <ErrorIcon />}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        )}

        {/* Credits */}
        <Box 
          sx={{ 
            position: 'fixed', 
            bottom: 16, 
            left: 16, 
            zIndex: 1000,
            bgcolor: 'rgba(0,0,0,0.7)',
            color: 'white',
            px: 2,
            py: 1,
            borderRadius: 2,
            fontSize: '0.8rem',
            fontFamily: isPokedexMode ? 'Orbitron, monospace' : 'Roboto, sans-serif',
          }}
        >
          Developed by Prasant Gupta And Team
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;