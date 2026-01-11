import express from 'express';
import backboard from '../services/backboard.js';
import storage from '../services/storage.js';

const router = express.Router();

/**
 * POST /api/capsules
 * Store a new decision capsule
 */
router.post('/', async (req, res) => {
    try {
        const { projectId, fileName, code, explanation, tags, decisionType } = req.body;

        if (!projectId || !fileName || !code || !explanation) {
            return res.status(400).json({
                error: 'Missing required fields: projectId, fileName, code, explanation'
            });
        }

        // Extract structured reasoning using AI (with fallback)
        let reasoning;
        try {
            reasoning = await backboard.extractReasoning(code, explanation, fileName);
        } catch (aiError) {
            console.warn('AI extraction failed, using simple reasoning:', aiError.message);
            reasoning = {
                problemContext: explanation,
                constraints: [],
                chosenApproach: 'See explanation',
                rejectedAlternatives: [],
                confidenceLevel: 'medium',
                tags: tags || []
            };
        }

        // Create capsule object
        const capsule = {
            projectId,
            fileName,
            code,
            explanation,
            reasoning,
            tags: tags || reasoning.tags || [],
            decisionType: decisionType || 'general',
            timestamp: new Date().toISOString()
        };

        // Save locally
        const savedCapsule = storage.saveCapsule(capsule);

        // Store in Backboard's long-term memory
        try {
            await backboard.storeDecisionCapsule(projectId, savedCapsule);
        } catch (backboardError) {
            console.warn('Backboard storage failed, continuing with local storage:', backboardError.message);
        }

        res.status(201).json({
            success: true,
            capsule: savedCapsule
        });

    } catch (error) {
        console.error('Error creating capsule:', error);
        res.status(500).json({
            error: 'Failed to create capsule',
            message: error.message
        });
    }
});

/**
 * GET /api/capsules/:projectId
 * Get all capsules for a project
 */
router.get('/:projectId', async (req, res) => {
    try {
        const { projectId } = req.params;
        const { search } = req.query;

        let capsules;
        if (search) {
            capsules = storage.searchCapsules(projectId, search);
        } else {
            capsules = storage.getCapsulesByProject(projectId);
        }

        res.json({
            success: true,
            capsules,
            count: capsules.length
        });

    } catch (error) {
        console.error('Error fetching capsules:', error);
        res.status(500).json({
            error: 'Failed to fetch capsules',
            message: error.message
        });
    }
});

/**
 * GET /api/capsules/detail/:id
 * Get a specific capsule by ID
 */
router.get('/detail/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const capsule = storage.getCapsule(id);

        if (!capsule) {
            return res.status(404).json({
                error: 'Capsule not found'
            });
        }

        res.json({
            success: true,
            capsule
        });

    } catch (error) {
        console.error('Error fetching capsule:', error);
        res.status(500).json({
            error: 'Failed to fetch capsule',
            message: error.message
        });
    }
});

/**
 * DELETE /api/capsules/:id
 * Delete a capsule
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = storage.deleteCapsule(id);

        if (!deleted) {
            return res.status(404).json({
                error: 'Capsule not found'
            });
        }

        res.json({
            success: true,
            message: 'Capsule deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting capsule:', error);
        res.status(500).json({
            error: 'Failed to delete capsule',
            message: error.message
        });
    }
});

export default router;
