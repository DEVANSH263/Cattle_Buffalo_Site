# Cattle & Buffalo Classifier

A React-based web application for AI-powered cattle and buffalo detection and breed identification. Features both a professional interface and a fun Pokédx-style theme.

## Features

### 🐄 Cattle Detection
- Upload images or capture from webcam
- AI-powered species detection (cattle vs buffalo)
- Breed identification with confidence scores
- Bounding box annotations
- Species probability breakdown

### 🎮 Dual Themes
- **Normal Mode**: Clean, professional Material-UI interface
- **Pokédx Mode**: Retro gaming aesthetic with animations and effects

### 📊 Detailed Results
- Overall confidence percentage
- Species-specific probabilities
- Breed identification
- Visual annotations on detected animals
- Comprehensive statistical breakdown

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. **Clone or download the project files**
   ```bash
   cd "C:\Desktop\New folder"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## How to Use

### Normal Mode
1. Click the upload area or use the camera button
2. Select an image containing cattle or buffalo
3. Click "Analyze Image" to process
4. View detailed results with confidence scores

### Pokédx Mode
1. Click the theme toggle button (bottom-right)
2. Use the "SELECT TARGET" area to upload images
3. Click "SCAN" to begin analysis
4. Watch the scanning animation and catch your cattle!

### Image Requirements
- **Formats**: JPG, PNG, GIF
- **Max Size**: 10MB
- **Content**: Should contain visible cattle or buffalo

## API Integration

The application connects to the cattle classifier API at:
```
https://cattle-classifier-667306373563.europe-west1.run.app
```

### Supported Parameters
- `yolo_conf`: YOLO confidence threshold (default: 0.25)
- `T_species`: Species threshold (default: 1)
- `SP_CONF_T`: Species confidence threshold (default: 0.7)
- `BR_CONF_T`: Breed confidence threshold (default: 0.6)
- `return_annotated_image`: Return annotated image (default: true)

## Project Structure

```
src/
├── components/
│   ├── NormalTheme.js       # Professional interface
│   ├── PokedexTheme.js      # Gaming-style interface
│   └── PokedexTheme.css     # Pokédx styling
├── utils/
│   └── api.js               # API utilities
├── config.js                # Configuration
├── App.js                   # Main application
├── index.js                 # Entry point
└── index.css                # Global styles
```

## Technologies Used

- **React 18**: Frontend framework
- **Material-UI**: Component library
- **Axios**: HTTP client
- **React Webcam**: Camera integration
- **CSS3**: Custom animations and styling

## Features Breakdown

### Normal Theme
- Clean Material-UI design
- Responsive grid layout
- Progress indicators
- Snackbar notifications
- Professional color scheme

### Pokédx Theme
- Retro sci-fi aesthetics
- Animated scanning effects
- Radar-style detection
- Glowing buttons and indicators
- Gaming-inspired sound effects (visual)
- Pokéball animations

### API Features
- Multi-part form data handling
- Error handling and validation
- File size and type checking
- Automatic retry logic
- CORS support

## Customization

### Adding New Themes
1. Create a new component in `components/`
2. Add theme switching logic in `App.js`
3. Update the theme toggle button

### Modifying API Parameters
Edit the `analyzeImage` function in `utils/api.js` to adjust default parameters.

### Styling Changes
- Normal theme: Modify the theme object in `App.js`
- Pokédx theme: Edit `components/PokedexTheme.css`

## Troubleshooting

### Common Issues

1. **API Connection Errors**
   - Check internet connection
   - Verify API endpoint is accessible
   - Check browser console for CORS errors

2. **File Upload Issues**
   - Ensure file size is under 10MB
   - Check file format (JPG, PNG, GIF only)
   - Try a different image

3. **Webcam Not Working**
   - Allow camera permissions in browser
   - Ensure camera is not used by other applications
   - Try refreshing the page

### Error Messages
- "File size too large": Reduce image size or compress
- "Invalid file type": Use JPG, PNG, or GIF format
- "Network error": Check internet connection
- "Service unavailable": API may be temporarily down

## Development

### Available Scripts
- `npm start`: Start development server
- `npm build`: Build for production
- `npm test`: Run tests
- `npm eject`: Eject from Create React App

### Building for Production
```bash
npm run build
```

The build folder will contain optimized files ready for deployment.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Credits

Developed by **Prasant Gupta And Team**

### API Credits
- Cattle/Buffalo Classification API
- Google Cloud Platform hosting

## License

This project is for educational and demonstration purposes.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure API endpoint is accessible
4. Try different images or browsers