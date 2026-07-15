class NeuroHub {
    constructor() {
        console.log('NeuroHub Creator Center initialized');
        this.currentMode = null;
        this.models = {};
        this.history = this.loadHistory();
        this.currentResult = null;
        this.cacheEnabled = false;
        this.lastRequest = null;
        this.loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));

        this.init();
    }

    async init() {
        console.log('Initializing Creator Tools...');
        try {
            await this.loadModels();
            console.log('AI Models loaded:', this.models);
            this.renderCreatorToolButtons();
            console.log('Creator tool buttons rendered');
            this.renderHistory();
            console.log('History rendered');
        } catch (error) {
            console.error('Error during initialization:', error);
        }
    }

    async loadModels() {
        try {
            const response = await fetch('/api/models');
            this.models = await response.json();
        } catch (error) {
            console.error('Failed to load AI models:', error);
            this.showError('Failed to load AI models');
        }
    }

    renderCreatorToolButtons() {
        const container = document.getElementById('modeButtons');
        const creatorTools = [
            { key: 'all-in-one', name: 'All-in-One', icon: 'fas fa-magic', description: 'Generate everything at once' },
            { key: 'title-generator', name: 'Title Generator', icon: 'fas fa-heading', description: 'Generate catchy video titles' },
            { key: 'description-generator', name: 'Description Generator', icon: 'fas fa-align-left', description: 'Create engaging descriptions' },
            { key: 'tag-generator', name: 'Tag Generator', icon: 'fas fa-tags', description: 'Generate relevant hashtags' },
            { key: 'image-generator', name: 'Image Generator', icon: 'fas fa-image', description: 'Generate images from text prompts' },
            { key: 'logo-generator', name: 'Logo Generator', icon: 'fas fa-crown', description: 'Generate logos and brand icons' },
            { key: 'banner-generator', name: 'Banner Generator', icon: 'fas fa-panorama', description: 'Generate banners and headers' },
            { key: 'script-generator', name: 'Script Generator', icon: 'fas fa-file-alt', description: 'Generate video scripts' },
            { key: 'voice-over', name: 'Voice Over', icon: 'fas fa-microphone', description: 'Generate voice narration' },
            { key: 'caption-generator', name: 'Caption Generator', icon: 'fas fa-closed-captioning', description: 'Auto-generate captions' },
            { key: 'content-optimizer', name: 'Content Optimizer', icon: 'fas fa-search-plus', description: 'Optimize for engagement' }
        ];

        container.innerHTML = creatorTools.map(tool => `
            <div class="col-md-6 col-lg-4">
                <button class="btn creator-tool-button w-100 h-100 py-3" data-mode="${tool.key}" onclick="app.selectMode('${tool.key}')">
                    <i class="${tool.icon} fa-2x mb-2"></i>
                    <div class="tool-name">${tool.name}</div>
                    <small class="tool-description text-muted">${tool.description}</small>
                </button>
            </div>
        `).join('');
    }

    selectMode(mode) {
        this.currentMode = mode;

        document.querySelectorAll('.creator-tool-button').forEach(btn => {
            btn.classList.remove('active');
        });

        const selectedButton = document.querySelector(`[data-mode="${mode}"]`);
        if (selectedButton) {
            selectedButton.classList.add('active');
        }

        this.updateModelSelect();
        this.renderToolInterface();
        document.getElementById('currentModeTitle').textContent = 
            mode.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

        // Smooth scroll to the interface section
        setTimeout(() => {
            const interfaceSection = document.getElementById('modeInterface').parentElement.parentElement;
            interfaceSection.scrollIntoView({ 
                behavior: 'smooth', 
                block: 'start' 
            });
        }, 100);
    }

    updateModelSelect() {
        const select = document.getElementById('modelSelect');

        const modelMapping = {
            'all-in-one': 'text-generation',
            'title-generator': 'text-generation',
            'description-generator': 'text-generation',
            'tag-generator': 'text-generation',
            'script-generator': 'text-generation',
            'content-optimizer': 'text-generation',
            'image-generator': 'text-to-image',
            'logo-generator': 'text-to-image',
            'banner-generator': 'text-to-image',
            'voice-over': 'text-to-speech',
            'caption-generator': 'automatic-speech-recognition'
        };

        const modelCategory = modelMapping[this.currentMode] || 'text-generation';
        const models = this.models[modelCategory] || [];

        select.innerHTML = '<option value="">Select AI Model</option>' +
            models.map(model => `<option value="${model}">${model.split('/').pop()}</option>`).join('');

        if (models.length > 0) {
            select.value = models[0];
        }
    }

    renderToolInterface() {
        const container = document.getElementById('modeInterface');

        switch (this.currentMode) {
            case 'all-in-one':
                container.innerHTML = this.getAllInOneInterface();
                break;
            case 'title-generator':
                container.innerHTML = this.getTitleGeneratorInterface();
                break;
            case 'description-generator':
                container.innerHTML = this.getDescriptionGeneratorInterface();
                break;
            case 'tag-generator':
                container.innerHTML = this.getTagGeneratorInterface();
                break;
            case 'image-generator':
                container.innerHTML = this.getImageGeneratorInterface();
                break;
            case 'logo-generator':
                container.innerHTML = this.getLogoGeneratorInterface();
                break;
            case 'banner-generator':
                container.innerHTML = this.getBannerGeneratorInterface();
                break;
            case 'script-generator':
                container.innerHTML = this.getScriptGeneratorInterface();
                break;
            case 'voice-over':
                container.innerHTML = this.getVoiceOverInterface();
                break;
            case 'caption-generator':
                container.innerHTML = this.getCaptionGeneratorInterface();
                break;
            case 'content-optimizer':
                container.innerHTML = this.getContentOptimizerInterface();
                break;
        }
    }

    getAllInOneInterface() {
        return `
            <div class="alert alert-info">
                <i class="fas fa-info-circle me-2"></i>
                Generate all video content at once: Title, Hashtags, Description, and Thumbnail (16:9)
            </div>
            <div class="mb-3">
                <label for="allInOneTopic" class="form-label">Video Topic</label>
                <textarea class="form-control" id="allInOneTopic" rows="4" placeholder="Describe what your video is about in detail..."></textarea>
                <small class="text-muted">Provide a detailed description to get the best results for all content types</small>
            </div>
            <button class="btn btn-primary btn-lg w-100" onclick="app.generateAllInOne()">
                <i class="fas fa-magic me-2"></i>Generate All Content
            </button>
        `;
    }

    getTitleGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="videoTopic" class="form-label">Video Topic/Content</label>
                <textarea class="form-control" id="videoTopic" rows="3" placeholder="Describe what your video is about..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="videoStyle" class="form-label">Video Style</label>
                    <select class="form-select" id="videoStyle">
                        <option value="">Select Style</option>
                        <option value="educational">Educational</option>
                        <option value="entertainment">Entertainment</option>
                        <option value="tutorial">Tutorial</option>
                        <option value="vlog">Vlog</option>
                        <option value="review">Review</option>
                        <option value="gaming">Gaming</option>
                        <option value="comedy">Comedy</option>
                        <option value="music">Music</option>
                        <option value="news">News</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="targetAudience" class="form-label">Target Audience</label>
                    <select class="form-select" id="targetAudience">
                        <option value="">Select Audience</option>
                        <option value="kids">Kids (6-12)</option>
                        <option value="teens">Teens (13-17)</option>
                        <option value="young-adults">Young Adults (18-25)</option>
                        <option value="adults">Adults (26-40)</option>
                        <option value="mature">Mature (40+)</option>
                        <option value="general">General Audience</option>
                    </select>
                </div>
            </div>
            <div class="mb-3">
                <label for="titleCount" class="form-label">Number of Titles to Generate</label>
                <select class="form-select" id="titleCount">
                    <option value="5">5 titles</option>
                    <option value="10">10 titles</option>
                    <option value="15">15 titles</option>
                </select>
            </div>
            <button class="btn btn-primary" onclick="app.generateTitles()">
                <i class="fas fa-heading me-1"></i>Generate Titles
            </button>
        `;
    }

    getDescriptionGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="videoTitle" class="form-label">Video Title</label>
                <input type="text" class="form-control" id="videoTitle" placeholder="Enter your video title...">
            </div>
            <div class="mb-3">
                <label for="videoContent" class="form-label">Video Content Summary</label>
                <textarea class="form-control" id="videoContent" rows="4" placeholder="Describe what happens in your video..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="callToAction" class="form-label">Call to Action</label>
                    <select class="form-select" id="callToAction">
                        <option value="">Select CTA</option>
                        <option value="subscribe">Subscribe & Like</option>
                        <option value="comment">Comment Below</option>
                        <option value="share">Share Video</option>
                        <option value="follow">Follow for More</option>
                        <option value="custom">Custom CTA</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="descriptionLength" class="form-label">Description Length</label>
                    <select class="form-select" id="descriptionLength">
                        <option value="medium">Short (50-100 words)</option>
                        <option value="very long">Medium (100-200 words)</option>
                        <option value="extemely long">Long (200+ words)</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateDescription()">
                <i class="fas fa-align-left me-1"></i>Generate Description
            </button>
        `;
    }

    getTagGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="contentTopic" class="form-label">Content Topic</label>
                <input type="text" class="form-control" id="contentTopic" placeholder="Main topic of your content...">
            </div>
            <div class="mb-3">
                <label for="contentCategory" class="form-label">Content Category</label>
                <select class="form-select" id="contentCategory">
                    <option value="">Select Category</option>
                    <option value="gaming">Gaming</option>
                    <option value="tech">Technology</option>
                    <option value="lifestyle">Lifestyle</option>
                    <option value="education">Education</option>
                    <option value="fitness">Fitness</option>
                    <option value="cooking">Cooking</option>
                    <option value="travel">Travel</option>
                    <option value="music">Music</option>
                    <option value="art">Art</option>
                    <option value="business">Business</option>
                </select>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="tagPlatform" class="form-label">Platform</label>
                    <select class="form-select" id="tagPlatform">
                        <option value="youtube">YouTube</option>
                        <option value="instagram">Instagram</option>
                        <option value="tiktok">TikTok</option>
                        <option value="twitter">Twitter</option>
                        <option value="linkedin">LinkedIn</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="tagCount" class="form-label">Number of Tags</label>
                    <select class="form-select" id="tagCount">
                        <option value="10">10 tags</option>
                        <option value="20">20 tags</option>
                        <option value="30">30 tags</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateTags()">
                <i class="fas fa-tags me-1"></i>Generate Tags
            </button>
        `;
    }

    getImageGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="imagePrompt" class="form-label">Image Description</label>
                <textarea class="form-control" id="imagePrompt" rows="4" placeholder="Describe the image you want to generate..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="imageStyle" class="form-label">Style</label>
                    <select class="form-select" id="imageStyle">
                        <option value="">Natural Style</option>
                        <option value="professional">Professional</option>
                        <option value="artistic">Artistic</option>
                        <option value="minimalist">Minimalist</option>
                        <option value="cartoon">Cartoon/Animated</option>
                        <option value="realistic">Photorealistic</option>
                        <option value="digital art">Digital Art</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="imageRatio" class="form-label">Aspect Ratio</label>
                    <select class="form-select" id="imageRatio">
                        <option value="1:1">1:1 (Square)</option>
                        <option value="16:9">16:9 (Landscape)</option>
                        <option value="9:16">9:16 (Portrait)</option>
                        <option value="4:3">4:3 (Standard)</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateImage()">
                <i class="fas fa-image me-1"></i>Generate Image
            </button>
        `;
    }

    getScriptGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="scriptTopic" class="form-label">Video Topic</label>
                <input type="text" class="form-control" id="scriptTopic" placeholder="What is your video about?">
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="scriptLength" class="form-label">Video Length</label>
                    <select class="form-select" id="scriptLength">
                        <option value="short">Short (30-60 seconds)</option>
                        <option value="medium">Medium (1-5 minutes)</option>
                        <option value="long">Long (5+ minutes)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="scriptTone" class="form-label">Tone</label>
                    <select class="form-select" id="scriptTone">
                        <option value="casual">Casual</option>
                        <option value="professional">Professional</option>
                        <option value="funny">Funny</option>
                        <option value="educational">Educational</option>
                        <option value="motivational">Motivational</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateScript()">
                <i class="fas fa-file-alt me-1"></i>Generate Script
            </button>
        `;
    }

    getHookGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="hookTopic" class="form-label">Video Topic</label>
                <input type="text" class="form-control" id="hookTopic" placeholder="What is your video about?">
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="hookType" class="form-label">Hook Type</label>
                    <select class="form-select" id="hookType">
                        <option value="question">Question Hook</option>
                        <option value="shocking">Shocking Statement</option>
                        <option value="story">Story Hook</option>
                        <option value="statistic">Statistic Hook</option>
                        <option value="problem">Problem Hook</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="hookCount" class="form-label">Number of Hooks</label>
                    <select class="form-select" id="hookCount">
                        <option value="5">5 hooks</option>
                        <option value="10">10 hooks</option>
                        <option value="15">15 hooks</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateHooks()">
                <i class="fas fa-fish me-1"></i>Generate Hooks
            </button>
        `;
    }

    getLogoGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="logoPrompt" class="form-label">Logo Description</label>
                <textarea class="form-control" id="logoPrompt" rows="3" placeholder="Describe the logo you want to generate..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="logoStyle" class="form-label">Style</label>
                    <select class="form-select" id="logoStyle">
                        <option value="">Natural Style</option>
                        <option value="modern">Modern</option>
                        <option value="minimalist">Minimalist</option>
                        <option value="vintage">Vintage</option>
                        <option value="professional">Professional</option>
                        <option value="creative">Creative/Artistic</option>
                        <option value="gaming">Gaming</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="logoNegative" class="form-label">Exclude (Optional)</label>
                    <input type="text" class="form-control" id="logoNegative" placeholder="What to exclude from logo...">
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="logoGuidance" class="form-label">Prompt Adherence</label>
                    <select class="form-select" id="logoGuidance">
                        <option value="2">Low (2)</option>
                        <option value="4">Medium (4)</option>
                        <option value="6" selected>High (6)</option>
                        <option value="8">Very High (8)</option>
                        <option value="10">Maximum (10)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="logoSteps" class="form-label">Quality Steps</label>
                    <select class="form-select" id="logoSteps">
                        <option value="15">Fast (15)</option>
                        <option value="25" selected>Standard (25)</option>
                        <option value="35">High (35)</option>
                        <option value="40">Maximum (40)</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateLogo()">
                <i class="fas fa-crown me-1"></i>Generate Logo
            </button>
        `;
    }

    getBannerGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="bannerPrompt" class="form-label">Banner Description</label>
                <textarea class="form-control" id="bannerPrompt" rows="3" placeholder="Describe the banner you want to generate..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="bannerTheme" class="form-label">Theme</label>
                    <select class="form-select" id="bannerTheme">
                        <option value="">Natural Style</option>
                        <option value="gaming">Gaming</option>
                        <option value="tech">Technology</option>
                        <option value="lifestyle">Lifestyle</option>
                        <option value="business">Business</option>
                        <option value="creative">Creative/Art</option>
                        <option value="educational">Educational</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="bannerNegative" class="form-label">Exclude (Optional)</label>
                    <input type="text" class="form-control" id="bannerNegative" placeholder="What to exclude from banner...">
                </div>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="bannerGuidance" class="form-label">Prompt Adherence</label>
                    <select class="form-select" id="bannerGuidance">
                        <option value="2">Low (2)</option>
                        <option value="4">Medium (4)</option>
                        <option value="6" selected>High (6)</option>
                        <option value="8">Very High (8)</option>
                        <option value="10">Maximum (10)</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="bannerSteps" class="form-label">Quality Steps</label>
                    <select class="form-select" id="bannerSteps">
                        <option value="15">Fast (15)</option>
                        <option value="25" selected>Standard (25)</option>
                        <option value="35">High (35)</option>
                        <option value="40">Maximum (40)</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateBanner()">
                <i class="fas fa-panorama me-1"></i>Generate Banner
            </button>
        `;
    }

    getVoiceOverInterface() {
        return `
            <div class="mb-3">
                <label for="voiceScript" class="form-label">Script Text</label>
                <textarea class="form-control" id="voiceScript" rows="6" placeholder="Enter the text you want to convert to speech..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="voiceLanguage" class="form-label">Language</label>
                    <select class="form-select" id="voiceLanguage">
                        <option value="en">English</option>
                        <option value="es">Spanish</option>
                        <option value="fr">French</option>
                        <option value="de">German</option>
                        <option value="it">Italian</option>
                        <option value="pt">Portuguese</option>
                        <option value="zh">Chinese</option>
                        <option value="ja">Japanese</option>
                        <option value="ko">Korean</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="voiceStyle" class="form-label">Voice Style</label>
                    <select class="form-select" id="voiceStyle">
                        <option value="neutral">Neutral</option>
                        <option value="enthusiastic">Enthusiastic</option>
                        <option value="calm">Calm</option>
                        <option value="professional">Professional</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.generateVoiceOver()">
                <i class="fas fa-microphone me-1"></i>Generate Voice Over
            </button>
        `;
    }

    getCaptionGeneratorInterface() {
        return `
            <div class="mb-3">
                <label for="audioFile" class="form-label">Upload Audio/Video File</label>
                <input type="file" class="form-control" id="audioFile" accept="audio/*,video/*">
            </div>
            <div class="mb-3">
                <label for="captionLanguage" class="form-label">Audio Language</label>
                <select class="form-select" id="captionLanguage">
                    <option value="en">English</option>
                    <option value="es">Spanish</option>
                    <option value="fr">French</option>
                    <option value="de">German</option>
                    <option value="it">Italian</option>
                    <option value="pt">Portuguese</option>
                    <option value="zh">Chinese</option>
                    <option value="ja">Japanese</option>
                    <option value="ko">Korean</option>
                </select>
            </div>
            <button class="btn btn-primary" onclick="app.generateCaptions()">
                <i class="fas fa-closed-captioning me-1"></i>Generate Captions
            </button>
        `;
    }

    getTrendAnalyzerInterface() {
        return `
            <div class="mb-3">
                <label for="trendKeywords" class="form-label">Keywords to Analyze</label>
                <input type="text" class="form-control" id="trendKeywords" placeholder="Enter keywords separated by commas...">
            </div>
            <div class="mb-3">
                <label for="trendPlatform" class="form-label">Platform</label>
                <select class="form-select" id="trendPlatform">
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="instagram">Instagram</option>
                    <option value="twitter">Twitter</option>
                    <option value="general">General Trends</option>
                </select>
            </div>
            <button class="btn btn-primary" onclick="app.analyzeTrends()">
                <i class="fas fa-chart-line me-1"></i>Analyze Trends
            </button>
        `;
    }

    getContentOptimizerInterface() {
        return `
            <div class="mb-3">
                <label for="optimizeContent" class="form-label">Content to Optimize</label>
                <textarea class="form-control" id="optimizeContent" rows="4" placeholder="Paste your title, description, or content here..."></textarea>
            </div>
            <div class="row mb-3">
                <div class="col-md-6">
                    <label for="optimizeGoal" class="form-label">Optimization Goal</label>
                    <select class="form-select" id="optimizeGoal">
                        <option value="engagement">Increase Engagement</option>
                        <option value="seo">Improve SEO</option>
                        <option value="clickthrough">Boost Click-through</option>
                        <option value="retention">Improve Retention</option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label for="optimizePlatform" class="form-label">Platform</label>
                    <select class="form-select" id="optimizePlatform">
                        <option value="youtube">YouTube</option>
                        <option value="instagram">Instagram</option>
                        <option value="tiktok">TikTok</option>
                        <option value="twitter">Twitter</option>
                    </select>
                </div>
            </div>
            <button class="btn btn-primary" onclick="app.optimizeContent()">
                <i class="fas fa-search-plus me-1"></i>Optimize Content
            </button>
        `;
    }

    async generateTitles() {
        const topic = document.getElementById('videoTopic').value;
        const style = document.getElementById('videoStyle').value;
        const audience = document.getElementById('targetAudience').value;
        const count = document.getElementById('titleCount').value;

        const validation = this.validateInput(topic, 'video topic', 3, 500);
        if (!validation.valid) {
            this.showError(validation.error);
            return;
        }

        const prompt = `Generate ${count} engaging and clickable video titles for a ${style} video about: ${validation.value}. Target audience: ${audience}. Make them catchy and optimized for engagement. Only give the titles, no additional text.`;

        const requestData = {
            messages: [{ role: 'user', content: prompt }]
        };

        this.lastRequest = { endpoint: '/api/text-generation', data: requestData };
        await this.makeAPIRequest('/api/text-generation', requestData);
    }

    async generateDescription() {
        const title = document.getElementById('videoTitle').value.trim();
        const content = document.getElementById('videoContent').value.trim();
        const cta = document.getElementById('callToAction').value;
        const length = document.getElementById('descriptionLength').value;

        if (!title || !content) {
            this.showError('Please fill in both title and content summary');
            return;
        }

        const prompt = `Create a ${length} video description for the title: "${title}". Video content: ${content}. Include a ${cta} call-to-action. Make it engaging and SEO-friendly. Only give the description, no additional text.`;

        await this.makeAPIRequest('/api/text-generation', {
            messages: [{ role: 'user', content: prompt }]
        });
    }

    async generateTags() {
        const topic = document.getElementById('contentTopic').value.trim();
        const category = document.getElementById('contentCategory').value;
        const platform = document.getElementById('tagPlatform').value;
        const count = document.getElementById('tagCount').value;

        if (!topic) {
            this.showError('Please enter a content topic');
            return;
        }

        const prompt = `Generate ${count} relevant hashtags for ${platform} content about: ${topic} in the ${category} category. Mix popular and niche tags for maximum reach. Only give the tags, no additional text.`;

        await this.makeAPIRequest('/api/text-generation', {
            messages: [{ role: 'user', content: prompt }]
        });
    }

    async generateAllInOne() {
        const videoTopic = document.getElementById('allInOneTopic').value.trim();

        if (!videoTopic) {
            this.showError('Please enter a video topic');
            return;
        }

        const textModel = document.getElementById('modelSelect').value;
        if (!textModel) {
            this.showError('Please select an AI model');
            return;
        }

        const imageModels = this.models['text-to-image'] || [];
        const imageModel = imageModels[0];
        
        if (!imageModel) {
            this.showError('No image generation model available');
            return;
        }

        this.loadingModal.show();

        try {
            const response = await fetch('/api/all-in-one', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    videoTopic: videoTopic,
                    textModel: textModel,
                    imageModel: imageModel
                })
            });

            const data = await response.json();
            this.loadingModal.hide();

            if (response.ok) {
                this.displayAllInOneResults(data);
                this.saveToHistory('all-in-one', videoTopic, data);
            } else {
                this.showError(data.error || 'Failed to generate content');
            }
        } catch (error) {
            this.loadingModal.hide();
            this.showError('Failed to generate all-in-one content: ' + error.message);
        }
    }

    displayAllInOneResults(data) {
        const resultsArea = document.getElementById('resultsArea');
        const resultsContent = document.getElementById('resultsContent');
        
        let html = '<div class="all-in-one-results">';
        
        html += '<div class="card mb-3"><div class="card-header"><h6 class="mb-0"><i class="fas fa-heading me-2"></i>Video Titles</h6></div><div class="card-body">';
        html += this.extractTextFromAIResponse(data.title);
        html += '</div></div>';
        
        html += '<div class="card mb-3"><div class="card-header"><h6 class="mb-0"><i class="fas fa-tags me-2"></i>Hashtags</h6></div><div class="card-body">';
        html += this.extractTextFromAIResponse(data.hashtags);
        html += '</div></div>';
        
        html += '<div class="card mb-3"><div class="card-header"><h6 class="mb-0"><i class="fas fa-align-left me-2"></i>Video Description</h6></div><div class="card-body">';
        html += this.extractTextFromAIResponse(data.description);
        html += '</div></div>';
        
        html += '<div class="card mb-3"><div class="card-header"><h6 class="mb-0"><i class="fas fa-image me-2"></i>Video Thumbnail (16:9)</h6></div><div class="card-body text-center">';
        if (data.thumbnail && data.thumbnail.image) {
            html += `<img src="data:image/png;base64,${data.thumbnail.image}" class="img-fluid" style="max-width: 100%; border-radius: 8px;" alt="Generated Thumbnail">`;
        } else {
            html += '<p class="text-muted">Thumbnail generation failed</p>';
        }
        html += '</div></div>';
        
        html += '</div>';
        
        resultsContent.innerHTML = html;
        resultsArea.style.display = 'block';
        
        this.currentResult = data;
        
        setTimeout(() => {
            resultsArea.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }

    extractTextFromAIResponse(response) {
        if (!response) return '<p class="text-muted">No content generated</p>';
        
        if (response.error) {
            return `<p class="text-danger">Error: ${response.error}</p>`;
        }
        
        if (response.result && response.result.response) {
            return `<pre class="bg-dark p-3 rounded text-light">${response.result.response}</pre>`;
        }
        
        if (response.response) {
            return `<pre class="bg-dark p-3 rounded text-light">${response.response}</pre>`;
        }
        
        return `<pre class="bg-dark p-3 rounded text-light">${JSON.stringify(response, null, 2)}</pre>`;
    }

    async generateImage() {
        const prompt = document.getElementById('imagePrompt').value;
        const style = document.getElementById('imageStyle').value;
        const ratio = document.getElementById('imageRatio').value;

        const validation = this.validateInput(prompt, 'image description', 3, 1000);
        if (!validation.valid) {
            this.showError(validation.error);
            return;
        }

        const model = document.getElementById('modelSelect').value;
        if (!model) {
            this.showError('Please select an AI model for image generation.');
            return;
        }

        let fullPrompt = validation.value;
        if (style) {
            fullPrompt = `${style} style image: ${validation.value}`;
        }

        const payload = { prompt: fullPrompt };

        try {
            // Set dimensions based on aspect ratio
            let width, height;
            if (model.includes('lucid-origin')) {
                // Default dimensions for lucid-origin
                width = 1120;
                height = 1120;
                
                if (ratio === '16:9') {
                    width = 1792;
                    height = 1008;
                } else if (ratio === '9:16') {
                    width = 630;
                    height = 1120;
                } else if (ratio === '4:3') {
                    width = 1493;
                    height = 1120;
                }
                
                payload.width = width;
                payload.height = height;
                payload.guidance = 4.5;
                payload.num_steps = 25;
            } else if (model.includes('phoenix')) {
                // Default dimensions for phoenix
                width = 1024;
                height = 1024;
                
                if (ratio === '16:9') {
                    width = 1820;
                    height = 1024;
                } else if (ratio === '9:16') {
                    width = 576;
                    height = 1024;
                } else if (ratio === '4:3') {
                    width = 1365;
                    height = 1024;
                }
                
                payload.width = width;
                payload.height = height;
                payload.guidance = 2;
                payload.num_steps = 25;
            }

            this.lastRequest = { endpoint: '/api/text-to-image', data: payload };
            await this.makeAPIRequest('/api/text-to-image', payload);
        } catch (error) {
            this.showError(`Failed to configure image generation: ${error.message}`);
        }
    }

    async generateLogo() {
        const prompt = document.getElementById('logoPrompt').value.trim();
        const style = document.getElementById('logoStyle').value;
        const negative = document.getElementById('logoNegative').value.trim();
        const guidance = parseFloat(document.getElementById('logoGuidance').value);
        const steps = parseInt(document.getElementById('logoSteps').value);

        if (!prompt) {
            this.showError('Please describe your logo');
            return;
        }

        const model = document.getElementById('modelSelect').value;
        let fullPrompt = prompt;
        if (style) {
            fullPrompt = `${style} style logo: ${prompt}`;
        }

        const payload = { prompt: fullPrompt };

        // Set square dimensions for logo (1:1 aspect ratio)
        if (model.includes('lucid-origin')) {
            payload.width = 1120;
            payload.height = 1120;
            payload.guidance = guidance || 4.5;
            payload.num_steps = steps;
        } else if (model.includes('phoenix')) {
            payload.width = 1024;
            payload.height = 1024;
            payload.guidance = guidance || 2;
            payload.num_steps = steps;
            if (negative) {
                payload.negative_prompt = negative;
            }
        }

        await this.makeAPIRequest('/api/text-to-image', payload);
    }

    async generateBanner() {
        const prompt = document.getElementById('bannerPrompt').value.trim();
        const theme = document.getElementById('bannerTheme').value;
        const negative = document.getElementById('bannerNegative').value.trim();
        const guidance = parseFloat(document.getElementById('bannerGuidance').value);
        const steps = parseInt(document.getElementById('bannerSteps').value);

        if (!prompt) {
            this.showError('Please describe your banner');
            return;
        }

        const model = document.getElementById('modelSelect').value;
        let fullPrompt = prompt;
        if (theme) {
            fullPrompt = `${theme} themed banner: ${prompt}`;
        }

        const payload = { prompt: fullPrompt };

        // Set 16:9 dimensions for banner
        if (model.includes('lucid-origin')) {
            payload.width = 1792; // 16:9 ratio based on max height
            payload.height = 1008;
            payload.guidance = guidance || 4.5;
            payload.num_steps = steps;
        } else if (model.includes('phoenix')) {
            payload.width = 1820; // 16:9 ratio based on max height  
            payload.height = 1024;
            payload.guidance = guidance || 2;
            payload.num_steps = steps;
            if (negative) {
                payload.negative_prompt = negative;
            }
        }

        await this.makeAPIRequest('/api/text-to-image', payload);
    }

    async generateScript() {
        const topic = document.getElementById('scriptTopic').value.trim();
        const length = document.getElementById('scriptLength').value;
        const tone = document.getElementById('scriptTone').value;

        if (!topic) {
            this.showError('Please enter a video topic');
            return;
        }

        const prompt = `Write a ${length} video script about: ${topic}. Use a ${tone} tone. Include an engaging hook, main content, and strong conclusion. Only give the script, no additional text.`;

        await this.makeAPIRequest('/api/text-generation', {
            messages: [{ role: 'user', content: prompt }]
        });
    }

    

    async generateVoiceOver() {
        const script = document.getElementById('voiceScript').value;
        const language = document.getElementById('voiceLanguage').value;

        const validation = this.validateInput(script, 'script text', 1, 5000);
        if (!validation.valid) {
            this.showError(validation.error);
            return;
        }

        if (validation.value.length > 2000) {
            const proceed = confirm('Your script is quite long and may take more time to generate. Do you want to continue?');
            if (!proceed) return;
        }

        const requestData = { text: validation.value, language };
        this.lastRequest = { endpoint: '/api/text-to-speech', data: requestData };
        await this.makeAPIRequest('/api/text-to-speech', requestData);
    }

    async generateCaptions() {
        const fileInput = document.getElementById('audioFile');

        if (!fileInput.files[0]) {
            this.showError('Please select an audio or video file to generate captions.');
            return;
        }

        try {
            this.showRetryMessage('Processing audio file...', 1, 1);
            const audioData = await this.fileToBase64(fileInput.files[0]);
            
            const requestData = { audio: audioData };
            this.lastRequest = { endpoint: '/api/automatic-speech-recognition', data: requestData };
            await this.makeAPIRequest('/api/automatic-speech-recognition', requestData);
        } catch (error) {
            this.showError(`File processing failed: ${error.message}`);
        }
    }

    

    async optimizeContent() {
        const content = document.getElementById('optimizeContent').value.trim();
        const goal = document.getElementById('optimizeGoal').value;
        const platform = document.getElementById('optimizePlatform').value;

        if (!content) {
            this.showError('Please enter content to optimize');
            return;
        }

        const prompt = `Optimize this content for ${goal} on ${platform}: "${content}". Provide specific improvements and explain why they would be more effective. Only give the optimized content, no additional text.`;

        await this.makeAPIRequest('/api/text-generation', {
            messages: [{ role: 'user', content: prompt }]
        });
    }

    async makeAPIRequest(endpoint, data, retryCount = 0) {
        const model = document.getElementById('modelSelect').value;
        if (!model) {
            this.showError('Please select an AI model first to continue.');
            return;
        }

        this.loadingModal.show();
        const maxRetries = 3;
        const retryDelay = 1000 * Math.pow(2, retryCount); // Exponential backoff

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ...data, model }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                this.loadingModal.hide(); // Always hide loading modal first
                
                const errorText = await response.text();
                let errorMessage = `Server error (${response.status})`;
                
                try {
                    const errorData = JSON.parse(errorText);
                    errorMessage = errorData.error || errorData.message || errorMessage;
                } catch (e) {
                    if (errorText.trim()) {
                        errorMessage = errorText;
                    }
                }

                // Add status code specific error messages
                switch (response.status) {
                    case 400:
                        errorMessage = `Bad Request: ${errorMessage}`;
                        break;
                    case 401:
                        errorMessage = `Unauthorized: Please check your API credentials`;
                        break;
                    case 403:
                        errorMessage = `Forbidden: Access denied to this resource`;
                        break;
                    case 404:
                        errorMessage = `Not Found: The requested resource is not available`;
                        break;
                    case 422:
                        errorMessage = `Invalid Input: ${errorMessage}`;
                        break;
                    case 429:
                        if (retryCount < maxRetries) {
                            this.showRetryMessage(`Rate limit reached. Retrying in ${retryDelay / 1000} seconds...`, retryCount + 1, maxRetries);
                            setTimeout(() => {
                                this.makeAPIRequest(endpoint, data, retryCount + 1);
                            }, retryDelay);
                            return;
                        }
                        errorMessage = `Rate limit exceeded. Please try again later.`;
                        break;
                    case 500:
                        if (retryCount < maxRetries) {
                            this.showRetryMessage(`Server temporarily unavailable. Retrying in ${retryDelay / 1000} seconds...`, retryCount + 1, maxRetries);
                            setTimeout(() => {
                                this.makeAPIRequest(endpoint, data, retryCount + 1);
                            }, retryDelay);
                            return;
                        }
                        errorMessage = `Server Error: ${errorMessage}`;
                        break;
                    case 502:
                        errorMessage = `Bad Gateway: Service temporarily unavailable`;
                        break;
                    case 503:
                        errorMessage = `Service Unavailable: Please try again later`;
                        break;
                    case 504:
                        errorMessage = `Gateway Timeout: Request took too long to process`;
                        break;
                    default:
                        errorMessage = `HTTP ${response.status}: ${errorMessage}`;
                }

                this.showError(errorMessage);
                return; // Exit early to prevent further processing
            }

            let result;
            try {
                result = await response.json();
            } catch (jsonError) {
                this.loadingModal.hide();
                this.showError('Invalid response format from server. Please try again or select a different model.');
                return;
            }

            // Ensure loading modal is hidden before processing result
            try {
                this.loadingModal.hide();
            } catch (modalError) {
                console.error('Error hiding modal:', modalError);
            }

            if (result.error) {
                this.showError(this.formatErrorMessage(result.error, result.details));
            } else {
                this.displayResult(result);
                if (this.cacheEnabled) {
                    this.saveToHistory(this.currentMode, data, result);
                }
            }
        } catch (error) {
            // Ensure loading modal is always hidden
            try {
                this.loadingModal.hide();
            } catch (modalError) {
                console.error('Error hiding modal:', modalError);
            }
            
            if (error.name === 'AbortError') {
                this.showError('Request timed out. The AI model may be busy. Please try again with a shorter prompt or select a different model.');
            } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError') || error.message.includes('fetch')) {
                if (retryCount < maxRetries) {
                    this.showRetryMessage(`Connection failed. Retrying in ${retryDelay / 1000} seconds...`, retryCount + 1, maxRetries);
                    
                    setTimeout(() => {
                        this.makeAPIRequest(endpoint, data, retryCount + 1);
                    }, retryDelay);
                    return;
                }
                this.showError('Network connection failed. Please check your internet connection and try again.');
            } else if (error.message.includes('JSON')) {
                this.showError('Invalid response format from server. Please try again or select a different model.');
            } else {
                this.showError(this.formatErrorMessage(error.message));
            }
        }
    }

    displayResult(result) {
        this.currentResult = result;
        const container = document.getElementById('resultsContent');
        const resultsArea = document.getElementById('resultsArea');

        let content = '';

        if (result.image) {
            // Direct image response (lucid-origin format)
            content = `<img src="data:image/png;base64,${result.image}" class="img-fluid rounded" alt="Generated Content">`;
        } else if (result.result && result.result.image) {
            // Nested image response (phoenix format or other models)
            content = `<img src="data:image/jpeg;base64,${result.result.image}" class="img-fluid rounded" alt="Generated Content">`;
        } else if (typeof result === 'string' && result.startsWith('/9j/')) {
            // Direct binary string response (phoenix 1.0 format)
            content = `<img src="data:image/jpeg;base64,${result}" class="img-fluid rounded" alt="Generated Content">`;
        } else if (result.audio) {
            content = `<audio controls class="w-100"><source src="data:audio/mp3;base64,${result.audio}" type="audio/mp3"></audio>`;
        } else if (result.text) {
            // Handle simplified text response (like from caption generator)
            const formattedText = this.formatMarkdown(result.text);
            content = `<div class="card"><div class="card-body">${formattedText}</div></div>`;
        } else if (result.result) {
            if (typeof result.result === 'string') {
                const formattedText = this.formatMarkdown(result.result);
                content = `<div class="card"><div class="card-body">${formattedText}</div></div>`;
            } else if (Array.isArray(result.result)) {
                if (result.result.length > 0 && typeof result.result[0] === 'object') {
                    content = '<div class="card"><div class="card-body">';
                    result.result.forEach((item, index) => {
                        if (item.label !== undefined) {
                            content += `<div class="mb-2"><strong>${item.label}</strong>`;
                            if (item.score !== undefined) content += ` (${(item.score * 100).toFixed(1)}%)`;
                            content += '</div>';
                        } else if (Array.isArray(item)) {
                            content += `<div class="mb-2">Result ${index + 1}: [${item.slice(0, 5).map(v => v.toFixed(3)).join(', ')}...]</div>`;
                        } else {
                            content += `<div class="mb-2">${JSON.stringify(item)}</div>`;
                        }
                    });
                    content += '</div></div>';
                } else {
                    content = `<div class="card"><div class="card-body"><pre class="mb-0 text-wrap">${result.result.join('\n')}</pre></div></div>`;
                }
            } else if (typeof result.result === 'object') {
                if (result.result.response) {
                    const formattedText = this.formatMarkdown(result.result.response);
                    content = `<div class="card"><div class="card-body">${formattedText}</div></div>`;
                } else {
                    content = '<div class="card"><div class="card-body">';
                    Object.entries(result.result).forEach(([key, value]) => {
                        content += `<div class="mb-2"><strong>${key}:</strong> <pre class="d-inline text-wrap">${typeof value === 'object' ? JSON.stringify(value, null, 2) : value}</pre></div>`;
                    });
                    content += '</div></div>';
                }
            }
        } else if (result.response) {
            const formattedText = this.formatMarkdown(result.response);
            content = `<div class="card"><div class="card-body">${formattedText}</div></div>`;
        } else {
            content = `<div class="card"><div class="card-body"><p class="mb-0">Content generated successfully!</p></div></div>`;
        }

        container.innerHTML = content;
        resultsArea.style.display = 'block';
        resultsArea.scrollIntoView({ behavior: 'smooth' });
    }

    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            // Validate file size (max 10MB)
            const maxSize = 10 * 1024 * 1024;
            if (file.size > maxSize) {
                reject(new Error('File too large. Maximum size is 10MB.'));
                return;
            }

            // Validate file type for audio files
            if (file.type.startsWith('audio/') || file.type.startsWith('video/')) {
                const validTypes = ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/mpeg', 'video/mp4', 'video/webm'];
                if (!validTypes.some(type => file.type.includes(type.split('/')[1]))) {
                    reject(new Error('Unsupported file format. Please use MP3, WAV, M4A, MP4, or WebM files.'));
                    return;
                }
            }

            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const base64 = reader.result.split(',')[1];
                    resolve(base64);
                } catch (error) {
                    reject(new Error('Failed to process file. Please try a different file.'));
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file. Please try again.'));
            reader.readAsDataURL(file);
        });
    }

    validateInput(value, type = 'text', minLength = 1, maxLength = 10000) {
        if (!value || typeof value !== 'string') {
            return { valid: false, error: `Please enter ${type}.` };
        }

        const trimmed = value.trim();
        if (trimmed.length < minLength) {
            return { valid: false, error: `${type} must be at least ${minLength} character${minLength > 1 ? 's' : ''} long.` };
        }

        if (trimmed.length > maxLength) {
            return { valid: false, error: `${type} must be less than ${maxLength} characters.` };
        }

        return { valid: true, value: trimmed };
    }

    retryLastRequest() {
        if (this.lastRequest) {
            this.makeAPIRequest(this.lastRequest.endpoint, this.lastRequest.data);
        }
    }

    clearResults() {
        const resultsArea = document.getElementById('resultsArea');
        resultsArea.style.display = 'none';
        this.currentResult = null;
    }

    saveToHistory(mode, input, output) {
        const historyItem = {
            id: Date.now(),
            mode,
            input,
            output,
            timestamp: new Date().toISOString()
        };

        this.history.unshift(historyItem);
        localStorage.setItem('neurohub_creator_history', JSON.stringify(this.history));
        this.renderHistory();
    }

    loadHistory() {
        try {
            return JSON.parse(localStorage.getItem('neurohub_creator_history') || '[]');
        } catch {
            return [];
        }
    }

    renderHistory() {
        const container = document.getElementById('historyContent');
        const historyArea = document.getElementById('historyArea');

        if (this.history.length === 0 || !this.cacheEnabled) {
            historyArea.style.display = 'none';
            return;
        }

        historyArea.style.display = 'block';

        container.innerHTML = this.history.map(item => `
            <div class="card mb-2">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start">
                        <div>
                            <h6 class="card-title">${item.mode.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}</h6>
                            <small class="text-muted">${new Date(item.timestamp).toLocaleString()}</small>
                        </div>
                        <button class="btn btn-sm btn-outline-secondary" onclick="app.loadHistoryItem(${item.id})">
                            <i class="fas fa-redo"></i>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    loadHistoryItem(id) {
        const item = this.history.find(h => h.id === id);
        if (item) {
            this.displayResult(item.output);
        }
    }

    formatErrorMessage(error, details = null) {
        if (typeof error === 'string') {
            // Handle common error patterns
            if (error.includes('Rate limit')) {
                return 'Rate limit exceeded. Please wait a moment and try again, or switch to a different AI model.';
            }
            if (error.includes('Bad input')) {
                return 'Invalid input parameters. Please check your settings and try again.';
            }
            if (error.includes('Model not found')) {
                return 'The selected AI model is currently unavailable. Please choose a different model.';
            }
            if (error.includes('insufficient_quota') || error.includes('quota')) {
                return 'AI service quota exceeded. Please try again later or contact support.';
            }
            if (error.includes('timeout')) {
                return 'Request timed out. The AI model may be busy. Please try again with a shorter prompt.';
            }
        }
        
        return error || 'An unexpected error occurred. Please try again.';
    }

    showError(message) {
        const container = document.getElementById('resultsContent');
        const resultsArea = document.getElementById('resultsArea');

        const formattedMessage = this.formatErrorMessage(message);

        container.innerHTML = `
            <div class="alert alert-danger error-state" role="alert">
                <div class="d-flex align-items-start">
                    <i class="fas fa-exclamation-triangle me-3 mt-1"></i>
                    <div class="flex-grow-1">
                        <h6 class="alert-heading mb-2">Error Occurred</h6>
                        <p class="mb-3">${formattedMessage}</p>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-outline-danger" onclick="app.retryLastRequest()">
                                <i class="fas fa-redo me-1"></i>Retry
                            </button>
                            <button class="btn btn-sm btn-outline-secondary" onclick="app.clearResults()">
                                <i class="fas fa-times me-1"></i>Clear
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        resultsArea.style.display = 'block';
        resultsArea.scrollIntoView({ behavior: 'smooth' });
    }

    showRetryMessage(message, currentRetry, maxRetries) {
        const container = document.getElementById('resultsContent');
        const resultsArea = document.getElementById('resultsArea');

        container.innerHTML = `
            <div class="alert alert-warning" role="alert">
                <div class="d-flex align-items-center">
                    <div class="spinner-border spinner-border-sm text-warning me-3" role="status"></div>
                    <div class="flex-grow-1">
                        <h6 class="alert-heading mb-1">Retrying Request</h6>
                        <p class="mb-2">${message}</p>
                        <div class="progress" style="height: 4px;">
                            <div class="progress-bar bg-warning" role="progressbar" 
                                 style="width: ${(currentRetry / maxRetries) * 100}%"></div>
                        </div>
                        <small class="text-muted mt-1">Attempt ${currentRetry} of ${maxRetries}</small>
                    </div>
                </div>
            </div>
        `;

        resultsArea.style.display = 'block';
        resultsArea.scrollIntoView({ behavior: 'smooth' });
    }

    copyResult() {
        if (this.currentResult) {
            const text = JSON.stringify(this.currentResult, null, 2);
            navigator.clipboard.writeText(text).then(() => {
                const btn = event.target.closest('button');
                const originalText = btn.innerHTML;
                btn.innerHTML = '<i class="fas fa-check me-1"></i>Copied!';
                setTimeout(() => {
                    btn.innerHTML = originalText;
                }, 2000);
            });
        }
    }

    downloadResult() {
        if (this.currentResult) {
            const text = JSON.stringify(this.currentResult, null, 2);
            const blob = new Blob([text], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `neurohub-creator-result-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        }
    }

    formatMarkdown(text) {
        if (!text) return '';

        let html = text
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^# (.*$)/gim, '<h1>$1</h1>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/__(.*?)__/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/_(.*?)_/g, '<em>$1</em>')
            .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
            .replace(/`(.*?)`/g, '<code>$1</code>')
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>')
            .replace(/^\* (.*$)/gim, '<li>$1</li>')
            .replace(/^\- (.*$)/gim, '<li>$1</li>')
            .replace(/^(\d+)\. (.*$)/gim, '<li>$2</li>');

        if (!html.includes('<h1>') && !html.includes('<h2>') && !html.includes('<h3>') && 
            !html.includes('<pre>') && !html.includes('<li>')) {
            html = '<p>' + html + '</p>';
        }

        html = html.replace(/(<li>.*<\/li>)/gs, function(match) {
            if (match.includes('1.') || /^\d+\./.test(match)) {
                return '<ol>' + match + '</ol>';
            } else {
                return '<ul>' + match + '</ul>';
            }
        });

        return html;
    }
}

// Global functions for HTML onclick handlers
function toggleCache() {
    window.app.cacheEnabled = document.getElementById('cacheToggle').checked;
    if (window.app.cacheEnabled) {
        window.app.renderHistory();
    } else {
        document.getElementById('historyArea').style.display = 'none';
    }
}

function clearCache() {
    if (confirm('Are you sure you want to clear all cached creator content?')) {
        localStorage.removeItem('neurohub_creator_history');
        location.reload();
    }
}

function copyResult() {
    if (window.app) {
        window.app.copyResult();
    }
}

function downloadResult() {
    if (window.app) {
        window.app.downloadResult();
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing NeuroHub Creator Center...');
    window.app = new NeuroHub();
    console.log('NeuroHub Creator Center initialized:', window.app);
});

// Fallback initialization in case DOMContentLoaded already fired
if (document.readyState === 'loading') {
    // DOMContentLoaded hasn't fired yet
} else {
    console.log('DOM already loaded, initializing NeuroHub Creator Center immediately...');
    window.app = new NeuroHub();
}