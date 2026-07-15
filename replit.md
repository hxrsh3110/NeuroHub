# NeuroHub Creator Center

## Overview

NeuroHub Creator Center is an AI-powered content creation platform designed for video creators and social media influencers. The application provides a comprehensive suite of tools to generate various content assets including titles, descriptions, tags, scripts, images, logos, banners, voice-overs, captions, and content optimization recommendations. Built with a Spring Boot backend and vanilla JavaScript frontend, the platform leverages AI models to help creators produce professional-quality content efficiently.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: Vanilla JavaScript with Bootstrap 5 Dark Theme
- **Design Pattern**: Single-page application (SPA) using a class-based JavaScript architecture
- **UI Framework**: Bootstrap 5 with custom midnight-themed CSS variables for consistent dark mode styling
- **State Management**: Client-side state managed within the `NeuroHub` class, including current tool mode, AI models, generation history, and cache settings
- **Client-side Storage**: LocalStorage for persisting user history and cache preferences across sessions

**Rationale**: The vanilla JavaScript approach provides lightweight, framework-free implementation suitable for a tool-focused application. Bootstrap ensures responsive design with minimal custom CSS, while the class-based architecture keeps the codebase organized and maintainable.

### Backend Architecture

**Technology Stack**: Spring Boot (Java)
- **Framework**: Spring Boot for RESTful API development
- **Static Resources**: Serves frontend assets (HTML, CSS, JavaScript) from `/static` directory
- **Configuration**: JSON-based configuration for external service credentials stored in `src/main/resources/config.json`

**Rationale**: Spring Boot provides a robust, production-ready framework with minimal configuration. The separation of static resources from dynamic API endpoints allows independent scaling and clear architectural boundaries.

### API Design

**Endpoint Structure**:
- `/api/models` - Retrieves available AI models for content generation
- Additional generation endpoints (implied by frontend tool buttons) for each creator tool

**Communication Pattern**: RESTful API with JSON request/payload format for seamless JavaScript integration.

### Content Generation Tools

The application implements 10 distinct AI-powered creator tools:

1. **Text Generation Tools**: Title, Description, Tag, Script, Caption, and Content Optimizer generators
2. **Visual Generation Tools**: Image, Logo, and Banner generators  
3. **Audio Tool**: Voice-over generation

Each tool supports customization parameters (style, tone, length, platform, audience, etc.) to tailor outputs to specific creator needs.

### UI/UX Design System

**Design Philosophy**: Dark-themed "midnight" aesthetic with gradient accents
- **Color System**: CSS custom properties defining gradients for primary, secondary, accent, success, warning, and danger states
- **Typography**: Inter font family for modern, readable interface
- **Spacing & Borders**: Consistent border radius variables (sm: 8px, default: 12px, lg: 16px, xl: 24px)
- **Transitions**: Cubic-bezier easing functions for smooth animations
- **Shadows**: Layered shadow system with hover and glow states for depth

**Pros**: Cohesive visual language, reduced eye strain with dark mode, professional appearance
**Cons**: Limited accessibility considerations for light mode users

### Caching Strategy

**Client-side Caching**: Optional cache toggle allowing users to save generation results locally
- Users can enable/disable caching per session
- Clear cache functionality for managing stored data
- History tracking of previous generations

**Rationale**: Reduces API calls for repeated requests and provides offline access to previously generated content. User control over caching respects privacy preferences.

## External Dependencies

### Third-party Services

**Cloudflare Integration**:
- **Purpose**: Likely used for AI model hosting or API gateway (based on account credentials in config)
- **Configuration**: Supports multiple Cloudflare accounts with account IDs and API tokens
- **Current Setup**: One active account configured, three placeholder slots for additional accounts

**Rationale**: Cloudflare Workers AI or similar services provide scalable, edge-deployed AI inference capabilities with global distribution.

### Frontend Libraries

1. **Bootstrap 5** (via CDN): UI component library and grid system
2. **Font Awesome 6** (via CDN): Icon library for tool buttons and UI elements  
3. **Google Fonts - Inter** (via CDN): Primary typography font family

### Build & Deployment

**Build Tool**: Maven (implied by `target/` directory structure)
- Compiled classes stored in `target/classes/`
- Static resources duplicated from `src/main/resources/static/` to `target/classes/static/`

**Deployment Consideration**: Configuration contains hardcoded API credentials that should be moved to environment variables for security.

### AI Models

**Model Registry**: Dynamic model loading via `/api/models` endpoint
- Backend maintains registry of available AI models
- Frontend adapts tool availability based on loaded models
- Supports multiple model types for different generation tasks

**Alternative Considered**: Hardcoded model list in frontend
**Pros of Current Approach**: Flexible model management, easy updates without frontend changes
**Cons**: Requires initial API call before tools are accessible