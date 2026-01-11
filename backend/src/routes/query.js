import express from 'express';
import backboard from '../services/backboard.js';
import storage from '../services/storage.js';

const router = express.Router();

/**
 * POST /api/query
 * Query the system about code decisions
 */
router.post('/', async (req, res) => {
    try {
        const { projectId, question, codeContext } = req.body;

        if (!projectId || !question) {
            return res.status(400).json({
                error: 'Missing required fields: projectId, question'
            });
        }

        // Get relevant capsules from local storage
        const allCapsules = storage.getCapsulesByProject(projectId);

        // Simple relevance scoring based on keyword matching
        const scoredCapsules = allCapsules.map(capsule => {
            const lowerQuestion = question.toLowerCase();
            let score = 0;

            // Check file name
            if (capsule.fileName && lowerQuestion.includes(capsule.fileName.toLowerCase())) {
                score += 10;
            }

            // Check tags
            if (capsule.tags) {
                capsule.tags.forEach(tag => {
                    if (lowerQuestion.includes(tag.toLowerCase())) {
                        score += 5;
                    }
                });
            }

            // Check reasoning
            if (capsule.reasoning) {
                const reasoning = JSON.stringify(capsule.reasoning).toLowerCase();
                const questionWords = lowerQuestion.split(' ').filter(w => w.length > 3);
                questionWords.forEach(word => {
                    if (reasoning.includes(word)) {
                        score += 1;
                    }
                });
            }

            // Check code
            if (capsule.code && codeContext) {
                const codeLower = capsule.code.toLowerCase();
                const contextLower = codeContext.toLowerCase();
                if (codeLower.includes(contextLower) || contextLower.includes(codeLower)) {
                    score += 15;
                }
            }

            return { ...capsule, relevanceScore: score };
        });

        // Sort by relevance and take top 3
        const relevantCapsules = scoredCapsules
            .filter(c => c.relevanceScore > 0)
            .sort((a, b) => b.relevanceScore - a.relevanceScore)
            .slice(0, 3);

        // Build context for AI
        let contextText = `Project Context:\n`;
        relevantCapsules.forEach((capsule, idx) => {
            contextText += `\n--- Decision ${idx + 1} ---\n`;
            contextText += `File: ${capsule.fileName}\n`;
            contextText += `When: ${new Date(capsule.timestamp).toLocaleDateString()}\n`;
            contextText += `Problem: ${capsule.reasoning?.problemContext || capsule.explanation}\n`;
            contextText += `Solution: ${capsule.reasoning?.chosenApproach || 'See code'}\n`;
            if (capsule.reasoning?.rejectedAlternatives?.length > 0) {
                contextText += `Rejected: ${capsule.reasoning.rejectedAlternatives.join(', ')}\n`;
            }
            if (capsule.reasoning?.constraints?.length > 0) {
                contextText += `Constraints: ${capsule.reasoning.constraints.join(', ')}\n`;
            }
        });

        if (codeContext) {
            contextText += `\nCurrent Code Context:\n${codeContext}\n`;
        }

        // Generate response using Backboard
        const prompt = `
${contextText}

Developer Question: ${question}

Based on the stored decision capsules above, provide a helpful, contextual answer. If the information is available in the capsules, reference specific decisions. If the information isn't available, say so honestly and provide general guidance.

Answer concisely and clearly.
`;

        let answer;
        try {
            answer = await backboard.generateResponse(prompt, 'medium');
        } catch (backboardError) {
            console.warn('Backboard query failed, using fallback:', backboardError.message);

            // Fallback answer
            if (relevantCapsules.length === 0) {
                answer = "I don't have any stored decision capsules that directly answer this question. You might want to store more context about your code decisions.";
            } else {
                answer = `Based on ${relevantCapsules.length} relevant decision(s):\n\n`;
                answer += relevantCapsules.map((c, idx) =>
                    `${idx + 1}. ${c.fileName}: ${c.reasoning?.problemContext || c.explanation}`
                ).join('\n\n');
            }
        }

        res.json({
            success: true,
            answer,
            relevantCapsules: relevantCapsules.map(c => ({
                id: c.id,
                fileName: c.fileName,
                timestamp: c.timestamp,
                relevanceScore: c.relevanceScore
            })),
            capsulesFound: relevantCapsules.length
        });

    } catch (error) {
        console.error('Error processing query:', error);
        res.status(500).json({
            error: 'Failed to process query',
            message: error.message
        });
    }
});

/**
 * POST /api/query/suggest-refactor
 * Suggest if code is safe to refactor based on stored decisions
 */
router.post('/suggest-refactor', async (req, res) => {
    try {
        const { projectId, fileName, proposedChange } = req.body;

        if (!projectId || !fileName) {
            return res.status(400).json({
                error: 'Missing required fields: projectId, fileName'
            });
        }

        // Find capsules related to this file
        const allCapsules = storage.getCapsulesByProject(projectId);
        const fileCapsules = allCapsules.filter(c =>
            c.fileName === fileName || c.fileName.includes(fileName) || fileName.includes(c.fileName)
        );

        if (fileCapsules.length === 0) {
            return res.json({
                success: true,
                safe: 'unknown',
                message: 'No decision history found for this file. Proceed with caution.',
                relatedDecisions: []
            });
        }

        // Analyze decisions
        const hasTemporaryTag = fileCapsules.some(c =>
            c.tags?.includes('temporary') || c.tags?.includes('hack')
        );

        const hasLowConfidence = fileCapsules.some(c =>
            c.reasoning?.confidenceLevel === 'low'
        );

        const constraints = fileCapsules.flatMap(c => c.reasoning?.constraints || []);

        let safe = 'maybe';
        let message = '';

        if (hasTemporaryTag) {
            safe = 'yes';
            message = '✅ This code was marked as temporary. Refactoring is encouraged.';
        } else if (hasLowConfidence) {
            safe = 'yes';
            message = '✅ Original decision had low confidence. Refactoring could improve it.';
        } else if (constraints.length > 0) {
            safe = 'maybe';
            message = `⚠️ Original constraints: ${constraints.join(', ')}. Check if these still apply.`;
        } else {
            safe = 'maybe';
            message = '⚠️ This was an intentional design decision. Review the reasoning before changing.';
        }

        res.json({
            success: true,
            safe,
            message,
            relatedDecisions: fileCapsules.map(c => ({
                id: c.id,
                timestamp: c.timestamp,
                reasoning: c.reasoning,
                tags: c.tags
            }))
        });

    } catch (error) {
        console.error('Error suggesting refactor:', error);
        res.status(500).json({
            error: 'Failed to suggest refactor',
            message: error.message
        });
    }
});

export default router;
