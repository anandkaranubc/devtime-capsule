import express from 'express';
import storage from '../services/storage.js';

const router = express.Router();

/**
 * POST /api/projects
 * Create a new project
 */
router.post('/', async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                error: 'Project name is required'
            });
        }

        const project = storage.saveProject({
            name,
            description: description || ''
        });

        res.status(201).json({
            success: true,
            project
        });

    } catch (error) {
        console.error('Error creating project:', error);
        res.status(500).json({
            error: 'Failed to create project',
            message: error.message
        });
    }
});

/**
 * GET /api/projects
 * Get all projects
 */
router.get('/', async (req, res) => {
    try {
        const projects = storage.getAllProjects();

        res.json({
            success: true,
            projects
        });

    } catch (error) {
        console.error('Error fetching projects:', error);
        res.status(500).json({
            error: 'Failed to fetch projects',
            message: error.message
        });
    }
});

/**
 * GET /api/projects/:id
 * Get a specific project
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const project = storage.getProject(id);

        if (!project) {
            return res.status(404).json({
                error: 'Project not found'
            });
        }

        res.json({
            success: true,
            project
        });

    } catch (error) {
        console.error('Error fetching project:', error);
        res.status(500).json({
            error: 'Failed to fetch project',
            message: error.message
        });
    }
});

/**
 * GET /api/projects/:id/stats
 * Get project statistics
 */
router.get('/:id/stats', async (req, res) => {
    try {
        const { id } = req.params;
        const project = storage.getProject(id);

        if (!project) {
            return res.status(404).json({
                error: 'Project not found'
            });
        }

        const stats = storage.getStats(id);

        res.json({
            success: true,
            stats
        });

    } catch (error) {
        console.error('Error fetching project stats:', error);
        res.status(500).json({
            error: 'Failed to fetch project stats',
            message: error.message
        });
    }
});

/**
 * DELETE /api/projects/:id
 * Delete a project and all its capsules
 */
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = storage.deleteProject(id);

        if (!deleted) {
            return res.status(404).json({
                error: 'Project not found'
            });
        }

        res.json({
            success: true,
            message: 'Project and all associated capsules deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting project:', error);
        res.status(500).json({
            error: 'Failed to delete project',
            message: error.message
        });
    }
});

export default router;
