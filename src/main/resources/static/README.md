
# NeuroHub Creator Center

## Overview

NeuroHub Creator Center is a comprehensive AI-powered platform designed to help content creators generate high-quality assets for their videos and social media content. Built with Spring Boot backend and vanilla JavaScript frontend, it integrates with Cloudflare Workers AI to provide various content generation capabilities.

## Features

### 🎯 Content Generation Tools

1. **Title Generator**
   - Generate catchy, clickable video titles
   - Customize by video style (educational, entertainment, tutorial, etc.)
   - Target specific audiences (kids, teens, adults, etc.)
   - Generate 5-15 title options

2. **Description Generator**
   - Create engaging video descriptions
   - Include call-to-action options
   - SEO-optimized content
   - Variable length options (short, medium, long)

3. **Tag Generator**
   - Generate relevant hashtags for different platforms
   - Platform-specific optimization (YouTube, Instagram, TikTok, etc.)
   - Category-based tag suggestions
   - 10-30 tag options

4. **Script Generator**
   - Create video scripts with engaging hooks
   - Customizable tone (casual, professional, funny, etc.)
   - Different length options (30s, 1-5min, 5+ min)
   - Structured content with intro, body, and conclusion

5. **Content Optimizer**
   - Optimize existing content for better engagement
   - Platform-specific recommendations
   - SEO and retention improvements
   - Goal-oriented optimization

### 🎨 Visual Content Generation

6. **Image Generator**
   - Generate images from text descriptions
   - Multiple style options (professional, artistic, minimalist, etc.)
   - Various aspect ratios (1:1, 16:9, 9:16, 4:3)
   - Professional quality output

7. **Logo Generator**
   - Create brand logos and icons
   - Square aspect ratio (1:1) optimized
   - Style customization options
   - Adjustable prompt adherence and quality steps

8. **Banner Generator**
   - Generate channel banners and headers
   - 16:9 aspect ratio optimized
   - Theme-based generation
   - High-quality output for social media

### 🎙️ Audio Content Generation

9. **Voice Over Generator**
   - Convert text to speech
   - Multiple language support
   - Various voice styles (neutral, enthusiastic, calm, professional)
   - High-quality audio output

10. **Caption Generator**
    - Auto-generate captions from audio/video files
    - Multi-language support
    - Accurate speech recognition
    - Time-saving transcription

## Technical Architecture

### Backend (Spring Boot)
- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **AI Integration**: Cloudflare Workers AI
- **Dependencies**: Jackson for JSON processing, Apache HttpClient for API calls

### Frontend (Vanilla JavaScript)
- **UI Framework**: Bootstrap 5.3.0 with custom dark theme
- **Icons**: Font Awesome 6.0.0
- **Styling**: Custom CSS with glassmorphism effects
- **JavaScript**: ES6+ features, async/await for API calls

### AI Models Used
- **Text Generation**: Llama 3.1/3.3, GPT models
- **Image Generation**: Leonardo Lucid Origin, Phoenix 1.0
- **Text-to-Speech**: MeloTTS
- **Speech Recognition**: Whisper (Large V3 Turbo, Tiny EN)
- **Text Classification**: BGE Reranker, DistilBERT

## API Endpoints

### Model Management
- `GET /api/models` - Retrieve available AI models

### Text Generation
- `POST /api/text-generation` - Generate text content
- `POST /api/summarization` - Summarize text
- `POST /api/text-classification` - Classify text
- `POST /api/translation` - Translate text

### Image Generation
- `POST /api/text-to-image` - Generate images from text
- `POST /api/image-to-image` - Transform existing images
- `POST /api/image-to-text` - Extract text from images
- `POST /api/image-classification` - Classify images

### Audio Processing
- `POST /api/text-to-speech` - Convert text to speech
- `POST /api/automatic-speech-recognition` - Convert speech to text

## How It Works

### 1. Tool Selection
- Users select from 10 different creator tools
- Each tool is optimized for specific content creation needs
- Interface automatically adapts based on selected tool

### 2. Input Configuration
- Tool-specific input forms with relevant parameters
- Model selection dropdown populated with compatible AI models
- Advanced options for fine-tuning generation parameters

### 3. AI Processing
- Frontend sends requests to Spring Boot backend
- Backend formats requests for Cloudflare Workers AI
- Different output schemas handled automatically
- Response processing optimized for each content type

### 4. Result Display
- Formatted results with proper styling
- Image content displayed with responsive design
- Audio content with playable controls
- Text content with markdown formatting support

### 5. Caching & History
- Optional caching system for generated content
- History tracking for easy content retrieval
- Export functionality for generated assets

## Configuration

### Environment Variables
Configure these in your Cloudflare Workers AI settings:
```
CLOUDFLARE_API_TOKEN=your_api_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
```

### Application Properties
```properties
server.port=5000
cloudflare.api.base=https://api.cloudflare.com/client/v4/accounts/{account-id}/ai/run
cloudflare.api.token=${CLOUDFLARE_API_TOKEN}
```

## Usage Examples

### Generating Video Titles
1. Select "Title Generator"
2. Enter your video topic
3. Choose video style and target audience
4. Select number of titles to generate (5-15)
5. Click "Generate Titles"

### Creating Thumbnails
1. Select "Image Generator"
2. Describe your desired thumbnail
3. Choose style and aspect ratio
4. Select AI model (Lucid Origin or Phoenix)
5. Click "Generate Image"

### Voice Over Creation
1. Select "Voice Over"
2. Enter your script text
3. Choose language and voice style
4. Click "Generate Voice Over"
5. Download the audio file

## Performance & Optimization

- **Lazy Loading**: Interface components loaded on demand
- **Caching**: Optional client-side caching for better performance
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Error Handling**: Comprehensive error handling with user-friendly messages

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Development Setup

1. Clone the repository
2. Configure Cloudflare API credentials
3. Run `mvn spring-boot:run`
4. Access at `http://localhost:5000`

## Contributing

This is a demonstration project showcasing AI-powered content creation tools. The modular architecture makes it easy to add new tools and integrate additional AI models.

## License

Educational and demonstration purposes. Please review Cloudflare Workers AI terms for commercial usage.

---

Built with ❤️ using Spring Boot, Cloudflare Workers AI, and modern web technologies.
