/**
 * generator.js
 * 
 * Handles AI-powered generation of daily technologies using Google's Gemini API.
 * This module separates the AI logic from UI components.
 */

// Configuration object - pulled from localStorage or defaults
const GeneratorConfig = {
    API_KEY: () => localStorage.getItem('google_ai_api_key') || null,
    TECH_COUNT: () => parseInt(localStorage.getItem('tech_count')) || 10,
    CATEGORIES: () => JSON.parse(localStorage.getItem('categories')) || [
        "AI Tools", 
        "Productivity Apps", 
        "Automation Software", 
        "Developer Tools", 
        "Communication Apps", 
        "Design Tools", 
        "Data Analytics", 
        "Cloud Services"
    ],
    MODEL_NAME: "gemini-pro"
};

/**
 * Main function to generate new technologies using Google AI
 * @returns {Promise<Array>} Resolves with array of technology objects
 */
async function generateTechnologies() {
    const apiKey = GeneratorConfig.API_KEY();
    
    if (!apiKey) {
        throw new Error("Google AI API key not set. Please configure it in the Admin Panel.");
    }

    const prompt = buildPrompt();

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GeneratorConfig.MODEL_NAME}:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }],
                generationConfig: {
                    temperature: 0.85,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 2048
                }
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
        }

        const result = await response.json();
        const rawText = result.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
            throw new Error("No valid response from AI model");
        }

        // Clean and parse JSON response
        return parseAndValidateAIResponse(rawText);

    } catch (error) {
        console.warn("AI Generation failed, falling back to sample data:", error.message);
        return generateSampleTechnologies(); // Fallback
    }
}

/**
 * Builds the prompt sent to the AI model
 * @returns {string} Formatted prompt
 */
function buildPrompt() {
    const count = GeneratorConfig.TECH_COUNT();
    const categories = GeneratorConfig.CATEGORIES().join(', ');
    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return `
Generate exactly ${count} innovative and realistic technology tools released this week, focusing on:
- Artificial Intelligence
- Productivity & Workflow Automation
- Daily Life Enhancement

Categories to use: ${categories}

For each tool, return a JSON object with these fields:
- name (creative but professional)
- category (must be one of the above)
- description (2–3 clear sentences explaining what it does and why it's useful)
- features (array of 3 concise bullet-point features)
- useCase (specific real-world application)

Return only a clean JSON array of ${count} such objects. Do NOT include markdown, code blocks, or explanations.
Make them sound like genuine 2025 releases from startups or major tech companies.
Focus on practicality, innovation, and relevance to remote work, personal efficiency, and automation.
`;
}

/**
 * Parses raw AI output and validates structure
 * @param {string} rawText - Raw string response from AI
 * @returns {Array} Parsed and validated tech array
 */
function parseAndValidateAIResponse(rawText) {
    try {
        // Clean up common AI quirks
        let cleaned = rawText.trim();
        
        // Remove markdown code block wrappers if present
        if (cleaned.startsWith('```json')) {
            cleaned = cleaned.replace(/```json\n?/, '').replace(/```\s*$/, '');
        } else if (cleaned.startsWith('```')) {
            cleaned = cleaned.replace(/```\w*\n?/, '').replace(/```\s*$/, '');
        }

        const parsed = JSON.parse(cleaned);

        if (!Array.isArray(parsed)) {
            throw new Error("Response is not an array");
        }

        // Validate each item
        return parsed.map(item => ({
            name: item.name?.trim() || 'Unnamed Tool',
            category: item.category || 'Technology',
            description: item.description?.trim() || 'No description available.',
            features: Array.isArray(item.features) 
                ? item.features.slice(0, 5).map(f => f.trim()) 
                : ['Feature unavailable'],
            useCase: item.useCase?.trim() || 'General productivity enhancement'
        }));

    } catch (parseError) {
        console.error("Failed to parse AI response:", parseError);
        throw new Error("Invalid format returned by AI. Could not extract structured data.");
    }
}

/**
 * Generates fallback sample data when AI fails
 * @returns {Array} Sample technology objects
 */
function generateSampleTechnologies() {
    const count = GeneratorConfig.TECH_COUNT();
    const categories = GeneratorConfig.CATEGORIES();
    const samples = [];

    const adjectives = ["Smart", "Auto", "Neural", "Quantum", "Swift", "Pro", "Ultra", "NextGen", "Deep", "Hyper"];
    const nouns = ["Flow", "Sync", "Hub", "Mind", "Pulse", "Core", "Drive", "Grid", "Edge", "Nexus"];

    for (let i = 0; i < count; i++) {
        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const noun = nouns[Math.floor(Math.random() * nouns.length)];
        const category = categories[i % categories.length];

        samples.push({
            name: `${adj}${noun} AI ${Math.floor(Math.random() * 99) + 1}`,
            category,
            description: `A cutting-edge ${category.toLowerCase()} platform that uses advanced machine learning to optimize workflows and enhance user productivity through intelligent automation.`,
            features: [
                "Real-time adaptive learning engine",
                "Seamless cross-platform integration",
                "Natural language command interface"
            ],
            useCase: `Ideal for professionals seeking to automate repetitive tasks in ${['marketing', 'development', 'design', 'customer service'][Math.floor(Math.random() * 4)]}`
        });
    }

    return samples;
}

// Export functions for use in main.js or admin.js (if modules are enabled)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { generateTechnologies, buildPrompt, parseAndValidateAIResponse, generateSampleTechnologies };
}