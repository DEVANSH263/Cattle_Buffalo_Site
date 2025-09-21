import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Container,
  Fade,
  Grow,
  Slide,
} from '@mui/material';
import {
  CatchingPokemon as CatchingPokemonIcon,
  PhotoCamera as PhotoCameraIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import Webcam from 'react-webcam';
import { formatFileSize } from '../utils/api';
import config from '../config';
import './PokedexTheme.css';

const PokedexTheme = ({ 
  selectedImage, 
  setSelectedImage, 
  previewUrl, 
  setPreviewUrl, 
  isProcessing, 
  results, 
  error, 
  annotatedImageBase64,
  onAnalyze, 
  onReset 
}) => {
  const webcamRef = useRef(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [scanningText, setScanningText] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [catchPhase, setCatchPhase] = useState('idle'); // idle, scanning, caught, failed

  useEffect(() => {
    if (isProcessing) {
      setCatchPhase('scanning');
      setShowResults(false);
      let phraseIndex = 0;
      const interval = setInterval(() => {
        setScanningText(config.POKEMON_STYLE.CATCHING_PHRASES[phraseIndex]);
        phraseIndex = (phraseIndex + 1) % config.POKEMON_STYLE.CATCHING_PHRASES.length;
      }, 1000);

      return () => clearInterval(interval);
    } else if (results) {
      setCatchPhase('caught');
      setScanningText('');
      setTimeout(() => setShowResults(true), 1000);
    } else if (error) {
      setCatchPhase('failed');
      setScanningText('');
    } else {
      setCatchPhase('idle');
      setScanningText('');
      setShowResults(false);
    }
  }, [isProcessing, results, error]);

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

  const renderPokedexEntry = (result, index) => {
    const species = result.label?.includes('buffalo') ? 'Buffalo' : 'Cattle';
    const breed = result.breed_top || 'Unknown';
    
    return (
      <Grow in={showResults} timeout={1000 + index * 500} key={index}>
        <Paper className="pokedex-entry" elevation={4}>
          <Box className="pokedex-header">
            <Typography variant="h5" className="pokedex-title">
              {species} #{String(index + 1).padStart(3, '0')}
            </Typography>
            <Box className="pokedex-pokeball" />
          </Box>
          
          <Box className="pokedex-content">
            <Box className="pokedex-image-container">
              {annotatedImageBase64 && (
                <img
                  src={`data:image/jpeg;base64,${annotatedImageBase64}`}
                  alt="Detected creature"
                  className="pokedex-creature-image"
                />
              )}
              <Box className="scanning-lines" />
            </Box>
            
            <Box className="pokedex-stats">
              <Typography variant="h6" className="creature-name">
                {breed}
              </Typography>
              
              <Box className="stat-bar">
                <Typography variant="body2">Confidence</Typography>
                <Box className="stat-fill" style={{width: `${result.conf * 100}%`}}>
                  <span className="stat-value">{(result.conf * 100).toFixed(1)}%</span>
                </Box>
              </Box>
              
              <Box className="stat-bar">
                <Typography variant="body2">Species</Typography>
                <Box className="stat-fill" style={{width: `${result.species_conf * 100}%`}}>
                  <span className="stat-value">{(result.species_conf * 100).toFixed(1)}%</span>
                </Box>
              </Box>
              
              <Box className="stat-bar">
                <Typography variant="body2">Breed</Typography>
                <Box className="stat-fill" style={{width: `${result.breed_conf * 100}%`}}>
                  <span className="stat-value">{(result.breed_conf * 100).toFixed(1)}%</span>
                </Box>
              </Box>
              
              <Box className="species-breakdown">
                <Typography variant="subtitle2" gutterBottom>
                  Species Analysis:
                </Typography>
                {Object.entries(result.species_probs || {}).map(([species, prob]) => (
                  <Box key={species} className="species-item">
                    <Typography variant="body2" className="species-name">
                      {species.charAt(0).toUpperCase() + species.slice(1)}
                    </Typography>
                    <Box className="species-bar">
                      <Box className="species-fill" style={{width: `${prob * 100}%`}} />
                      <span className="species-percent">{(prob * 100).toFixed(1)}%</span>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
          
          <Box className="pokedex-footer">
            <Typography variant="body2" className="pokedex-description">
              A {breed} {species.toLowerCase()} has been successfully identified and catalogued.
              Confidence level indicates the AI's certainty in this classification.
            </Typography>
          </Box>
        </Paper>
      </Grow>
    );
  };

  return (
    <Box className="pokedex-container">
      <Container maxWidth="lg">
        {/* Pokédex Header */}
        <Box className="pokedex-main-header">
          <Typography variant="h2" className="pokedex-logo">
            CATTLE-DEX
          </Typography>
          <Typography variant="h6" className="pokedex-subtitle">
            Livestock Detection System v2.0
          </Typography>
          <Box className="header-lights">
            <Box className={`indicator-light ${catchPhase}`} />
            <Box className={`indicator-light ${isProcessing ? 'scanning' : 'idle'}`} />
            <Box className={`indicator-light ${results ? 'success' : 'idle'}`} />
          </Box>
        </Box>

        {/* Main Pokédex Body */}
        <Paper className="pokedex-body" elevation={6}>
          <Box className="pokedex-screen-container">
            {/* Left Side - Camera/Upload */}
            <Box className="pokedex-left">
              <Paper className="pokedex-screen" elevation={2}>
                <Box className="screen-header">
                  <Typography variant="h6">SCAN TARGET</Typography>
                  <Box className="screen-indicator" />
                </Box>
                
                <Box className="screen-content">
                  {previewUrl ? (
                    <Box className="image-preview-container">
                      <img
                        src={previewUrl}
                        alt="Target creature"
                        className="target-image"
                      />
                      {isProcessing && <Box className="scanning-overlay" />}
                    </Box>
                  ) : showWebcam ? (
                    <Box className="webcam-container">
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        className="webcam-feed"
                      />
                      <Box className="webcam-crosshair" />
                    </Box>
                  ) : (
                    <Box className="upload-zone" onClick={() => document.getElementById('pokedex-file-input').click()}>
                      <CatchingPokemonIcon className="upload-icon" />
                      <Typography variant="h6">SELECT TARGET</Typography>
                      <Typography variant="body2">Click to upload image</Typography>
                    </Box>
                  )}
                </Box>
                
                <input
                  id="pokedex-file-input"
                  type="file"
                  accept={config.UPLOAD.ACCEPT}
                  onChange={handleImageSelect}
                  style={{ display: 'none' }}
                />
              </Paper>
              
              {/* Control Buttons */}
              <Box className="pokedex-controls">
                <Button
                  className={`pokedex-button camera-btn ${showWebcam ? 'active' : ''}`}
                  onClick={() => setShowWebcam(!showWebcam)}
                >
                  <PhotoCameraIcon />
                  {showWebcam ? 'HIDE CAM' : 'CAMERA'}
                </Button>
                
                {showWebcam && (
                  <Button
                    className="pokedex-button capture-btn"
                    onClick={captureFromWebcam}
                  >
                    CAPTURE
                  </Button>
                )}
                
                <Button
                  className="pokedex-button reset-btn"
                  onClick={onReset}
                  disabled={isProcessing}
                >
                  <RefreshIcon />
                  RESET
                </Button>
              </Box>
            </Box>

            {/* Right Side - Analysis */}
            <Box className="pokedex-right">
              <Paper className="pokedex-screen analysis-screen" elevation={2}>
                <Box className="screen-header">
                  <Typography variant="h6">ANALYSIS</Typography>
                  <Box className={`screen-indicator ${catchPhase}`} />
                </Box>
                
                <Box className="analysis-content">
                  {catchPhase === 'scanning' && (
                    <Fade in={true}>
                      <Box className="scanning-display">
                        <Box className="scanning-animation">
                          <Box className="radar-sweep" />
                          <Box className="radar-grid" />
                        </Box>
                        <Typography variant="h6" className="scanning-text">
                          {scanningText}
                        </Typography>
                        <Box className="progress-dots">
                          <span>.</span><span>.</span><span>.</span>
                        </Box>
                      </Box>
                    </Fade>
                  )}
                  
                  {catchPhase === 'caught' && results && (
                    <Slide direction="up" in={true} timeout={800}>
                      <Box className="success-display">
                        <Typography variant="h5" className="success-text">
                          CREATURE IDENTIFIED!
                        </Typography>
                        <CatchingPokemonIcon className="success-icon" />
                      </Box>
                    </Slide>
                  )}
                  
                  {catchPhase === 'failed' && error && (
                    <Fade in={true}>
                      <Box className="error-display">
                        <Typography variant="h6" className="error-text">
                          SCAN FAILED
                        </Typography>
                        <Typography variant="body2" className="error-message">
                          {error}
                        </Typography>
                      </Box>
                    </Fade>
                  )}
                  
                  {catchPhase === 'idle' && (
                    <Box className="idle-display">
                      <Typography variant="h6">Ready to scan...</Typography>
                      <Typography variant="body2">Upload an image to begin analysis</Typography>
                    </Box>
                  )}
                </Box>
              </Paper>
              
              {/* Scan Button */}
              <Box className="scan-button-container">
                <Button
                  className={`scan-button ${catchPhase}`}
                  onClick={onAnalyze}
                  disabled={!selectedImage || isProcessing}
                >
                  <Box className="button-glow" />
                  <Typography variant="h6">
                    {isProcessing ? 'SCANNING...' : 'SCAN'}
                  </Typography>
                </Button>
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Results Display */}
        {results && Array.isArray(results) && results.length > 0 && (
          <Box className="results-container">
            {results.map((result, index) => renderPokedexEntry(result, index))}
          </Box>
        )}
      </Container>
    </Box>
  );
};

export default PokedexTheme;