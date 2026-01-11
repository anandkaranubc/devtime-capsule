import axios from 'axios';

class BackboardService {
    constructor() {
        this.apiKey = process.env.BACKBOARD_API_KEY;
        this.apiUrl = process.env.BACKBOARD_API_URL || 'https://api.backboard.io/v1';
        this.client = axios.create({
            baseURL: this.apiUrl,
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
    }

    /**
     * Store a decision capsule in Backboard's long-term memory
     */
    async storeDecisionCapsule(projectId, capsule) {
        try {
            const memory = {
                type: 'long_term',
                content: JSON.stringify(capsule),
                metadata: {
                    projectId,
                    fileName: capsule.fileName,
                    timestamp: capsule.timestamp,
                    tags: capsule.tags || [],
                    decisionType: capsule.decisionType
                }
            };

            const response = await this.client.post('/memory/store', memory);
            return response.data;
        } catch (error) {
            console.error('Error storing capsule in Backboard:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Query Backboard using RAG for code context and memory retrieval
     */
    async queryWithRAG(projectId, query, codeContext = null) {
        try {
            const payload = {
                query,
                projectId,
                useRAG: true,
                searchType: 'hybrid', // BM25 + semantic
                includeMemory: true,
                maxResults: 5
            };

            if (codeContext) {
                payload.context = codeContext;
            }

            const response = await this.client.post('/query', payload);
            return response.data;
        } catch (error) {
            console.error('Error querying Backboard:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Use model routing for optimal cost/quality
     */
    async generateResponse(prompt, complexity = 'medium') {
        try {
            const modelMap = {
                'low': 'gpt-3.5-turbo',
                'medium': 'gpt-4',
                'high': 'gpt-4-turbo'
            };

            const payload = {
                model: modelMap[complexity] || 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: 'You are DevTime Capsule, an AI that helps developers understand the reasoning behind code decisions. Always provide clear, contextual answers based on stored memories and code context.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 1000
            };

            const response = await this.client.post('/chat/completions', payload);
            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('Error generating response:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Extract reasoning from code using AI
     */
    async extractReasoning(code, explanation, fileName) {
        try {
            const prompt = `
Analyze this code and extract the key decision-making information:

File: ${fileName}
Code:
\`\`\`
${code}
\`\`\`

Developer's Explanation:
${explanation}

Extract and structure:
1. Problem Context: What problem does this solve?
2. Constraints: Time, performance, technical limitations
3. Chosen Approach: What solution was implemented?
4. Rejected Alternatives: What other options were considered and why they weren't chosen
5. Confidence Level: How confident was the decision (low/medium/high)
6. Tags: Relevant tags (performance, security, temporary, etc.)

Return as JSON with these exact keys: problemContext, constraints, chosenApproach, rejectedAlternatives, confidenceLevel, tags
`;

            const response = await this.generateResponse(prompt, 'high');

            // Parse JSON from response
            const jsonMatch = response.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }

            // Fallback structure
            return {
                problemContext: explanation,
                constraints: [],
                chosenApproach: 'See code',
                rejectedAlternatives: [],
                confidenceLevel: 'medium',
                tags: []
            };
        } catch (error) {
            console.error('Error extracting reasoning:', error);
            throw error;
        }
    }

    /**
     * Search memories by project and filters
     */
    async searchMemories(projectId, filters = {}) {
        try {
            const params = {
                projectId,
                type: 'long_term',
                ...filters
            };

            const response = await this.client.get('/memory/search', { params });
            return response.data;
        } catch (error) {
            console.error('Error searching memories:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Create or update project session state
     */
    async updateProjectState(projectId, state) {
        try {
            const response = await this.client.post('/state/update', {
                projectId,
                state
            });
            return response.data;
        } catch (error) {
            console.error('Error updating project state:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Get project session state
     */
    async getProjectState(projectId) {
        try {
            const response = await this.client.get(`/state/${projectId}`);
            return response.data;
        } catch (error) {
            console.error('Error getting project state:', error.response?.data || error.message);
            throw error;
        }
    }
}

export default new BackboardService();
