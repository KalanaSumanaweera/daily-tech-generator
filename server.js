const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// ✅ FIX: Add Security Headers Middleware
app.use((req, res, next) => {
    // Remove restrictive CSP that's causing issues
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    
    // Allow connections (fixes the error)
    res.setHeader('Connect-Src', "'self' https://generativelanguage.googleapis.com");
    
    next();
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Data storage
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
}

const dataFile = path.join(dataDir, 'technologies.json');

/**
 * Load technologies from file
 */
function loadTechnologies() {
    try {
        if (fs.existsSync(dataFile)) {
            const data = fs.readFileSync(dataFile, 'utf-8');
            return JSON.parse(data);
        }
    } catch (error) {
        console.error('Error loading data:', error);
    }
    return {};
}

/**
 * Save technologies to file
 */
function saveTechnologies(data) {
    try {
        fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error saving data:', error);
    }
}

let techDatabase = loadTechnologies();

/**
 * GET /api/technologies/today
 */
app.get('/api/technologies/today', (req, res) => {
    const today = new Date().toDateString();
    const technologies = techDatabase[today] || [];
    res.json(technologies);
});

/**
 * GET /api/technologies/archive
 */
app.get('/api/technologies/archive', (req, res) => {
    const archive = Object.entries(techDatabase)
        .map(([date, techs]) => ({
            date,
            count: techs.length,
            technologies: techs
        }))
        .reverse();
    res.json(archive);
});

/**
 * POST /api/generate
 */
app.post('/api/generate', async (req, res) => {
    try {
        const technologies = await generateTechnologies();
        const today = new Date().toDateString();
        techDatabase[today] = technologies;
        saveTechnologies(techDatabase);
        
        res.json({ 
            success: true, 
            count: technologies.length,
            technologies 
        });
    } catch (error) {
        res.status(500).json({ 
            error: error.message,
            success: false 
        });
    }
});

/**
 * POST /api/clear-cache
 */
app.post('/api/clear-cache', (req, res) => {
    techDatabase = {};
    saveTechnologies(techDatabase);
    res.json({ success: true, message: 'Cache cleared' });
});

/**
 * POST /api/test-connection
 */
app.post('/api/test-connection', async (req, res) => {
    const apiKey = req.body.apiKey || process.env.GOOGLE_AI_API_KEY;
    
    if (!apiKey) {
        return res.status(400).json({ 
            success: false, 
            error: 'API key not provided' 
        });
    }

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "Say 'Connection successful' in one sentence."
                        }]
                    }]
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'API request failed');
        }

        res.json({ success: true, message: 'API connection successful!' });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

/**
 * Generate technologies using Google AI
 */
async function generateTechnologies() {
    const apiKey = process.env.GOOGLE_AI_API_KEY;
    
    if (!apiKey || apiKey === 'YOUR_API_KEY_PLACEHOLDER') {
        throw new Error('Google AI API key not configured in .env file');
    }

    const prompt = buildPrompt();

    try {
        // ✅ UPDATED: Use gemini-1.5-flash or gemini-1.5-pro
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    generationConfig: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 4096  // Increased for better responses
                    }
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || response.statusText);
        }

        const result = await response.json();
        const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
            throw new Error('No valid response from AI model');
        }

        return parseAndValidateAIResponse(rawText);

    } catch (error) {
        console.warn('AI Generation failed:', error.message);
        return generateSampleTechnologies();
    }
}

/**
 * Build the prompt for AI
 */
function buildPrompt() {
    const techCount = process.env.TECH_COUNT || 10;
    const categories = [
        "AI Tools", 
        "Productivity Apps", 
        "Automation Software", 
        "Developer Tools", 
        "Communication Apps", 
        "Design Tools", 
        "Data Analytics", 
        "Cloud Services"
    ];

    return `
Generate exactly ${techCount} innovative and realistic technology tools released this week, focusing on:
- Artificial Intelligence
- Productivity & Workflow Automation
- Daily Life Enhancement

Categories to use: ${categories.join(', ')}

For each tool, return a JSON object with these fields:
- name (creative but professional)
- category (must be one of the above)
- description (2–3 clear sentences explaining what it does and why it's useful)
- features (array of 3 concise bullet-point features)
- useCase (specific real-world application)

Return only a clean JSON array of ${techCount} such objects. Do NOT include markdown, code blocks, or explanations.
Make them sound like genuine 2025 releases from startups or major tech companies.
Focus on practicality, innovation, and relevance to remote work, personal efficiency, and automation.
`;
}

/**
 * Parse and validate AI response
 */
function parseAndValidateAIResponse(rawText) {
    try {
        let cleaned = rawText.trim();
        
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/```json\n?/, '').replace(/```\s*$/, '');
        } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/```\w*\n?/, '').replace(/```\s*$/, '');
        }

        const parsed = JSON.parse(cleaned);

        if (!Array.isArray(parsed)) {
            throw new Error('Response is not an array');
        }

        return parsed.map(item => ({
            name: item.name?.trim() || 'Unnamed Tool',
            category: item.category || 'Technology',
            description: item.description?.trim() || 'No description available.',
            features: Array.isArray(item.features) 
                ? item.features.slice(0, 5).map(f => typeof f === 'string' ? f.trim() : String(f)) 
                : ['Feature unavailable'],
            useCase: item.useCase?.trim() || 'General productivity enhancement'
        }));

    } catch (error) {
        console.error('Failed to parse AI response:', error);
        throw new Error('Invalid format returned by AI');
    }
}

/**
 * Generate sample technologies (fallback)
 */
function generateSampleTechnologies() {
    const techCount = process.env.TECH_COUNT || 10;
    const categories = [
        "AI Tools", 
        "Productivity Apps", 
        "Automation Software", 
        "Developer Tools", 
        "Communication Apps", 
        "Design Tools", 
        "Data Analytics", 
        "Cloud Services"
    ];

    const samples = [];
    const adjectives = ["Smart", "Auto", "Neural", "Quantum", "Swift", "Pro", "Ultra", "NextGen"];
    const nouns = ["Flow", "Sync", "Hub", "Mind", "Pulse", "Core", "Drive", "Grid"];

    for (let i = 0; i < techCount; i++) {
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const category = categories[i % categories.length];

        samples.push({
            name: `${adj}${noun} ${Math.floor(Math.random() * 99) + 1}`,
            category,
            description: `A cutting-edge ${category.toLowerCase()} platform using advanced machine learning to optimize workflows and enhance productivity through intelligent automation.`,
            features: [
                "Real-time adaptive learning engine",
                "Seamless cross-platform integration",
                "Natural language command interface"
            ],
            useCase: `Ideal for professionals seeking to automate tasks in ${['marketing', 'development', 'design'][i % 3]}`
        });
    }

    return samples;
}

/**
 * Schedule automatic generation
 */
function scheduleGeneration() {
    const updateTime = process.env.UPDATE_TIME || '22:00';
    const [hours, minutes] = updateTime.split(':');
    const timezone = process.env.TIMEZONE || 'Asia/Colombo';
    
    const cronTime = `${minutes} ${hours} * * *`;
    
    cron.schedule(cronTime, async () => {
        console.log(`[${new Date().toISOString()}] Running scheduled generation...`);
        try {
            const technologies = await generateTechnologies();
            const today = new Date().toDateString();
            techDatabase[today] = technologies;
            saveTechnologies(techDatabase);
            console.log(`✓ Generated ${technologies.length} technologies for ${today}`);
        } catch (error) {
            console.error('✗ Generation failed:', error.message);
        }
    }, { timezone });

    console.log(`⏰ Scheduler active: Will generate at ${updateTime} ${timezone}`);
}

/**
 * Start server
 */
app.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════╗');
    console.log('║   🚀 TechDaily Generator Started      ║');
    console.log(`║   📍 Server: http://localhost:${PORT}        ║`);
    console.log('║   ⚙️  Mode: Production                 ║');
    console.log('╚════════════════════════════════════════╝\n');
    
    scheduleGeneration();
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    process.exit(0);
});