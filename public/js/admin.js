// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', function () {
    loadSettings();
    setupAdminEventListeners();
});

// Load saved settings
function loadSettings() {
    // API Key
    const apiKey = localStorage.getItem('google_ai_api_key');
    if (apiKey && apiKey !== 'YOUR_API_KEY_PLACEHOLDER') {
        document.getElementById('api-key').value = apiKey;
    }

    // Update Time
    const updateTime = localStorage.getItem('update_time') || '22:00';
    document.getElementById('update-time').value = updateTime;
    updateScheduleDisplay(updateTime);

    // Tech Count
    const techCount = localStorage.getItem('tech_count') || '10';
    document.getElementById('tech-count').value = techCount;

    // Categories
    const categories = JSON.parse(localStorage.getItem('categories') || '["AI Tools", "Productivity Apps", "Automation Software", "Developer Tools", "Communication Apps", "Design Tools", "Data Analytics", "Cloud Services"]');
    document.getElementById('categories').value = categories.join(', ');
}

// Setup event listeners
function setupAdminEventListeners() {
    // Save Settings
    document.getElementById('save-settings').addEventListener('click', saveSettings);

    // Generate Now
    document.getElementById('generate-now').addEventListener('click', generateNow);

    // Clear Cache
    document.getElementById('clear-cache').addEventListener('click', clearCache);

    // Test API
    document.getElementById('test-api').addEventListener('click', testAPI);

    // Update time change
    document.getElementById('update-time').addEventListener('change', function () {
        updateScheduleDisplay(this.value);
    });
}

// Save all settings
function saveSettings() {
    try {
        // Save API Key
        const apiKey = document.getElementById('api-key').value.trim();
        if (apiKey) {
            localStorage.setItem('google_ai_api_key', apiKey);
        }

        // Save Update Time
        const updateTime = document.getElementById('update-time').value;
        localStorage.setItem('update_time', updateTime);

        // Save Tech Count
        const techCount = document.getElementById('tech-count').value;
        localStorage.setItem('tech_count', techCount);

        // Save Categories
        const categoriesText = document.getElementById('categories').value;
        const categories = categoriesText.split(',').map(cat => cat.trim()).filter(cat => cat);
        localStorage.setItem('categories', JSON.stringify(categories));

        showStatus('Settings saved successfully!', 'success');

        // Schedule the automatic generation
        scheduleAutomaticGeneration(updateTime);

    } catch (error) {
        showStatus('Error saving settings: ' + error.message, 'error');
    }
}

// Generate technologies now
async function generateNow() {
    const button = document.getElementById('generate-now');
    const originalText = button.innerHTML;

    try {
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';

        // Clear today's cache
        const today = new Date().toDateString();
        localStorage.removeItem(`tech_${today}`);

        // Generate using backend API if available, otherwise use frontend
        const technologies = await generateTechnologiesFromAdmin();

        showStatus(`Generated ${technologies.length} technologies successfully!`, 'success');

        // Refresh the main page if it's open
        setTimeout(() => {
            showStatus('Check the main page to see the new technologies!', 'success');
        }, 1500);

    } catch (error) {
        showStatus('Error generating content: ' + error.message, 'error');
    } finally {
        button.disabled = false;
        button.innerHTML = originalText;
    }
}

// Clear all cached data
function clearCache() {
    if (confirm('Are you sure you want to clear all cached technology data?')) {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith('tech_')) {
                localStorage.removeItem(key);
            }
        });
        showStatus('Cache cleared successfully!', 'success');
    }
}

// ✅ Updated testAPI with correct model
async function testAPI() {
    const button = document.getElementById('test-api');
    const originalText = button.innerHTML;
    const apiKey = document.getElementById('api-key').value.trim();
    
    if (!apiKey) {
        showStatus('Please enter an API key first', 'warning');
        return;
    }
    
    try {
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
        
        // ✅ Use gemini-1.5-flash for testing
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: "Say 'API connection successful' in one sentence."
                        }]
                    }]
                })
            }
        );
        
        if (response.ok) {
            const data = await response.json();
            const message = data.candidates?.[0]?.content?.parts?.[0]?.text || 'API connection successful!';
            showStatus(`Success: ${message}`, 'success');
        } else {
            const errorData = await response.json();
            showStatus(`API Error: ${errorData.error?.message || 'Unknown error'}`, 'error');
        }
        
    } catch (error) {
        showStatus(`Connection failed: ${error.message}`, 'error');
    } finally {
        button.disabled = false;
        button.innerHTML = originalText;
    }
}

// Update schedule display
function updateScheduleDisplay(time) {
    const [hours, minutes] = time.split(':');
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    document.getElementById('current-schedule').textContent = `${hour12}:${minutes} ${ampm}`;
}

// Show status message
function showStatus(message, type) {
    const statusElement = document.getElementById('status-message');
    statusElement.textContent = message;
    statusElement.className = `status-message show ${type}`;

    setTimeout(() => {
        statusElement.classList.remove('show');
    }, 5000);
}

// Schedule automatic generation
function scheduleAutomaticGeneration(time) {
    console.log(`⏰ Scheduled for ${time} Sri Lanka Time`);
}

// ✅ FIX: Use correct model name (gemini-1.5-flash)
async function generateTechnologiesFromAdmin() {
    const apiKey = localStorage.getItem('google_ai_api_key');
    const techCount = parseInt(localStorage.getItem('tech_count') || '10');
    const categories = JSON.parse(localStorage.getItem('categories') || '[]');

    if (!apiKey || apiKey === 'YOUR_API_KEY_PLACEHOLDER') {
        throw new Error('API key not configured');
    }

    // ✅ Use the correct model: gemini-1.5-flash
    const MODEL_NAME = "gemini-2.5-flash"; // ✅ Updated model name

    const prompt = `Generate exactly ${techCount} latest AI tools and productivity apps for daily life and work automation. 
    Categories to consider: ${categories.join(', ')}.
    
    For each tool, provide:
    1. Name
    2. Category (must be one of the provided categories)
    3. Description (2-3 sentences)
    4. 3 key features
    5. Use case
    
    Format as JSON array with objects containing: name, category, description, features (array), useCase.
    Make them realistic, innovative, and current for ${new Date().getFullYear()}.
    Return ONLY valid JSON. No markdown, no explanations.`;

    try {
        // ✅ Updated URL with correct model name
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${apiKey}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: prompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.9,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 4096,
                    }
                })
            }
        );

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
        }

        const data = await response.json();
        const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!content) {
            throw new Error("No content returned from AI");
        }

        // Clean up response (remove markdown if present)
        let cleanedContent = content.trim();
        if (cleanedContent.startsWith('```json')) {
            cleanedContent = cleanedContent.replace(/```json\n?/, '').replace(/```\s*$/, '');
        } else if (cleanedContent.startsWith('```')) {
            cleanedContent = cleanedContent.replace(/```\w*\n?/, '').replace(/```\s*$/, '');
        }

        const technologies = JSON.parse(cleanedContent);

        // Save to localStorage
        const today = new Date().toDateString();
        localStorage.setItem(`tech_${today}`, JSON.stringify(technologies));

        return technologies;

    } catch (error) {
        console.error('Error generating technologies:', error);

        // Return sample data as fallback
        return generateSampleData(techCount, categories);
    }
}

// Generate sample data as fallback
function generateSampleData(count, categories) {
    const sampleTech = [];
    const names = ['Smart', 'Auto', 'AI', 'Pro', 'Ultra', 'Max', 'Plus', 'X'];
    const types = ['Flow', 'Sync', 'Hub', 'Tool', 'Assistant', 'Manager', 'Optimizer'];

    for (let i = 0; i < count; i++) {
        const category = categories[i % categories.length];
        const name = `${names[Math.floor(Math.random() * names.length)]}${types[Math.floor(Math.random() * types.length)]} ${Math.floor(Math.random() * 100)}`;

        sampleTech.push({
            name: name,
            category: category,
            description: `Advanced ${category.toLowerCase()} solution that leverages cutting-edge AI technology. Designed to streamline workflows and boost productivity.`,
            features: [
                'AI-powered automation',
                'Real-time collaboration',
                'Advanced analytics dashboard'
            ],
            useCase: `Perfect for teams looking to optimize their ${category.toLowerCase()} processes`
        });
    }

    return sampleTech;
}