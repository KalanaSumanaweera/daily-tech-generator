// Configuration
const CONFIG = {
    API_KEY: localStorage.getItem('google_ai_api_key') || 'YOUR_API_KEY_PLACEHOLDER',
    UPDATE_TIME: localStorage.getItem('update_time') || '22:00',
    TECH_COUNT: parseInt(localStorage.getItem('tech_count')) || 10,
    CATEGORIES: JSON.parse(localStorage.getItem('categories') || '["AI Tools", "Productivity Apps", "Automation Software", "Developer Tools", "Communication Apps", "Design Tools", "Data Analytics", "Cloud Services"]')
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    displayCurrentDate();
    loadTodaysTech();
    loadArchive();
    setupEventListeners();
    checkAutoUpdate();
});

// Display current date
function displayCurrentDate() {
    const dateElement = document.getElementById('current-date');
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('en-US', options);
    dateElement.textContent = today;
}

// Load today's technologies
async function loadTodaysTech() {
    const container = document.getElementById('tech-container');
    const today = new Date().toDateString();
    const savedData = localStorage.getItem(`tech_${today}`);
    
    if (savedData) {
        displayTechnologies(JSON.parse(savedData));
    } else {
        // Show loading state
        container.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>Generating today's technologies...</p>
            </div>
        `;
        
        // Generate new content
        await generateTechnologies();
    }
}

// Generate technologies using Google AI
async function generateTechnologies() {
    const container = document.getElementById('tech-container');
    
    try {
        // Check if API key is set
        if (CONFIG.API_KEY === 'YOUR_API_KEY_PLACEHOLDER') {
            container.innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                    <p style="color: var(--warning-color); margin-bottom: 1rem;">
                        <i class="fas fa-exclamation-triangle"></i> API Key not configured
                    </p>
                    <p>Please go to <a href="admin.html" style="color: var(--primary-color);">Admin Panel</a> to set up your Google AI API key.</p>
                </div>
            `;
            return;
        }

        // Here we'll use the Google Generative AI API (Gemini)
        const prompt = `Generate ${CONFIG.TECH_COUNT} latest AI tools and productivity apps for daily life and work automation. 
        Categories to consider: ${CONFIG.CATEGORIES.join(', ')}.
        
        For each tool, provide:
        1. Name
        2. Category
        3. Description (2-3 sentences)
        4. 3 key features
        5. Use case
        
        Format as JSON array with objects containing: name, category, description, features (array), useCase.
        Make them realistic and current for ${new Date().getFullYear()}.`;

        // Simulated response for demonstration (replace with actual API call)
        const technologies = await fetchFromGoogleAI(prompt);
        
        // Save to localStorage
        const today = new Date().toDateString();
        localStorage.setItem(`tech_${today}`, JSON.stringify(technologies));
        
        // Display the technologies
        displayTechnologies(technologies);
        
    } catch (error) {
        console.error('Error generating technologies:', error);
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 3rem;">
                <p style="color: var(--error-color);">Error loading technologies. Please try again later.</p>
            </div>
        `;
    }
}

// Fetch from Google AI (Gemini API)
async function fetchFromGoogleAI(prompt) {
    // For demonstration, returning sample data
    // Replace this with actual Google AI API call
    
    // Actual API call would look like:
    /*
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=' + CONFIG.API_KEY, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }]
        })
    });
    
    const data = await response.json();
    // Parse the response and return technologies array
    */
    
    // Sample data for demonstration
    return [
        {
            name: "AutoFlow AI",
            category: "Automation Software",
            description: "Intelligent workflow automation tool that uses machine learning to optimize repetitive tasks. Seamlessly integrates with popular productivity apps to create smart automation chains.",
            features: [
                "Visual workflow builder with AI suggestions",
                "Cross-platform integration with 500+ apps",
                "Natural language automation commands"
            ],
            useCase: "Perfect for businesses looking to automate customer service, data entry, and email management"
        },
        {
            name: "MindSync Pro",
            category: "AI Tools",
            description: "Advanced AI-powered note-taking and knowledge management system. Automatically organizes, links, and summarizes your thoughts and documents using GPT-4 technology.",
            features: [
                "Real-time AI summarization",
                "Smart content linking and tagging",
                "Voice-to-text with context understanding"
            ],
            useCase: "Ideal for researchers, students, and professionals managing large amounts of information"
        },
        {
            name: "CodeAssist Ultra",
            category: "Developer Tools",
            description: "Next-generation AI pair programmer that goes beyond code completion. Understands project context and provides architectural suggestions and security analysis.",
            features: [
                "Context-aware code generation",
                "Automated security vulnerability detection",
                "Multi-language support with best practices"
            ],
            useCase: "Essential for developers wanting to increase productivity and code quality"
        },
        {
            name: "DesignFlow AI",
            category: "Design Tools",
            description: "Revolutionary design assistant that creates professional graphics, UI/UX layouts, and brand assets. Uses advanced AI to understand design principles and brand guidelines.",
            features: [
                "One-click design generation from text prompts",
                "Brand consistency enforcement",
                "Real-time collaboration with AI suggestions"
            ],
            useCase: "Perfect for startups and small businesses needing professional design work quickly"
        },
        {
            name: "DataPulse Analytics",
            category: "Data Analytics",
            description: "Comprehensive business intelligence platform powered by AI. Automatically discovers insights, predicts trends, and generates actionable reports from complex datasets.",
            features: [
                "Automated insight discovery",
                "Predictive analytics with 95% accuracy",
                "Natural language data querying"
            ],
            useCase: "Invaluable for data analysts and business leaders making data-driven decisions"
        },
        {
            name: "TeamSync Hub",
            category: "Communication Apps",
            description: "AI-enhanced team collaboration platform that intelligently manages communications, schedules, and project updates. Reduces meeting time by 40% through smart summaries.",
            features: [
                "AI meeting scheduler and summarizer",
                "Smart notification prioritization",
                "Automated task extraction from conversations"
            ],
            useCase: "Ideal for remote teams wanting to improve communication efficiency"
        },
        {
            name: "CloudOptima",
            category: "Cloud Services",
            description: "Intelligent cloud resource management platform that optimizes costs and performance. Uses predictive analytics to automatically scale resources based on usage patterns.",
            features: [
                "Multi-cloud cost optimization",
                "Predictive auto-scaling",
                "Security compliance automation"
            ],
            useCase: "Essential for DevOps teams managing complex cloud infrastructures"
        },
        {
            name: "FocusMode Pro",
            category: "Productivity Apps",
            description: "Smart productivity companion that learns your work patterns and optimizes your schedule. Blocks distractions and suggests optimal times for deep work based on your energy levels.",
            features: [
                "AI-powered time blocking",
                "Distraction prediction and prevention",
                "Energy level tracking and optimization"
            ],
            useCase: "Perfect for professionals and students looking to maximize their productive hours"
        },
        {
            name: "VoiceCommand AI",
            category: "AI Tools",
            description: "Advanced voice assistant for professional use that understands complex commands and context. Integrates with enterprise systems for hands-free operation.",
            features: [
                "Context-aware voice commands",
                "Multi-language support with accent recognition",
                "Custom command creation with AI learning"
            ],
            useCase: "Ideal for executives and busy professionals needing hands-free productivity"
        },
        {
            name: "SecureShield AI",
            category: "Automation Software",
            description: "Comprehensive cybersecurity automation platform that uses AI to detect, prevent, and respond to threats in real-time. Reduces security incident response time by 80%.",
            features: [
                "Real-time threat detection and response",
                "Automated security patching",
                "AI-powered incident investigation"
            ],
            useCase: "Critical for IT teams protecting sensitive business data and infrastructure"
        }
    ];
}

// Display technologies in the grid
function displayTechnologies(technologies) {
    const container = document.getElementById('tech-container');
    container.innerHTML = '';
    
    technologies.forEach((tech, index) => {
        const card = createTechCard(tech, index);
        container.appendChild(card);
    });
}

// Create technology card element
function createTechCard(tech, index) {
    const card = document.createElement('div');
    card.className = 'tech-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    // Select icon based on category
    const iconMap = {
        'AI Tools': 'fa-brain',
        'Productivity Apps': 'fa-rocket',
        'Automation Software': 'fa-robot',
        'Developer Tools': 'fa-code',
        'Communication Apps': 'fa-comments',
        'Design Tools': 'fa-palette',
        'Data Analytics': 'fa-chart-line',
        'Cloud Services': 'fa-cloud'
    };
    
    const icon = iconMap[tech.category] || 'fa-microchip';
    
    card.innerHTML = `
        <div class="tech-header">
            <div class="tech-icon">
                <i class="fas ${icon}"></i>
            </div>
            <div class="tech-title">
                <h3>${tech.name}</h3>
                <span class="tech-category">${tech.category}</span>
            </div>
        </div>
        <p class="tech-description">${tech.description}</p>
        <ul class="tech-features">
            ${tech.features.map(feature => `<li>${feature}</li>`).join('')}
        </ul>
        <div class="tech-footer">
            <a href="#" class="tech-link">
                Learn more <i class="fas fa-arrow-right"></i>
            </a>
            <div class="tech-meta">
                <span><i class="fas fa-lightbulb"></i> ${tech.useCase.split(' ').slice(0, 3).join(' ')}...</span>
            </div>
        </div>
    `;
    
    // Add animation
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.animation = 'fadeInUp 0.5s forwards';
    
    return card;
}

// Load archive of previous days
function loadArchive() {
    const container = document.getElementById('archive-container');
    container.innerHTML = '';
    
    // Get last 7 days
    for (let i = 1; i <= 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateString = date.toDateString();
        const savedData = localStorage.getItem(`tech_${dateString}`);
        
        if (savedData) {
            const technologies = JSON.parse(savedData);
            const archiveItem = document.createElement('div');
            archiveItem.className = 'archive-item';
            archiveItem.innerHTML = `
                <div class="archive-date">${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</div>
                <div class="archive-count">${technologies.length} technologies</div>
            `;
            archiveItem.addEventListener('click', () => {
                displayTechnologies(technologies);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            container.appendChild(archiveItem);
        }
    }
    
    if (container.children.length === 0) {
        container.innerHTML = '<p style="color: var(--text-secondary);">No archived content yet</p>';
    }
}

// Setup event listeners
function setupEventListeners() {
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            refreshBtn.disabled = true;
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt fa-spin"></i> Refreshing...';
            
            // Clear today's cache and regenerate
            const today = new Date().toDateString();
            localStorage.removeItem(`tech_${today}`);
            await loadTodaysTech();
            
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh';
        });
    }
}

// Check for automatic updates
function checkAutoUpdate() {
    setInterval(() => {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        if (currentTime === CONFIG.UPDATE_TIME) {
            // It's update time!
            generateTechnologies();
        }
    }, 60000); // Check every minute
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeInUp {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);