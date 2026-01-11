import { v4 as uuidv4 } from 'uuid';

/**
 * In-memory storage for demo purposes
 * In production, this would be a database (PostgreSQL, MongoDB, etc.)
 */
class StorageService {
    constructor() {
        this.capsules = new Map();
        this.projects = new Map();
    }

    // Capsule operations
    saveCapsule(capsule) {
        const id = capsule.id || uuidv4();
        const fullCapsule = {
            ...capsule,
            id,
            createdAt: capsule.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.capsules.set(id, fullCapsule);

        // Add to project's capsule list
        const project = this.projects.get(capsule.projectId);
        if (project) {
            if (!project.capsules) project.capsules = [];
            if (!project.capsules.includes(id)) {
                project.capsules.push(id);
            }
            this.projects.set(capsule.projectId, project);
        }

        return fullCapsule;
    }

    getCapsule(id) {
        return this.capsules.get(id);
    }

    getCapsulesByProject(projectId) {
        return Array.from(this.capsules.values())
            .filter(c => c.projectId === projectId)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    searchCapsules(projectId, query) {
        const projectCapsules = this.getCapsulesByProject(projectId);

        if (!query || query.trim() === '') {
            return projectCapsules;
        }

        const lowerQuery = query.toLowerCase();

        return projectCapsules.filter(capsule => {
            return (
                capsule.fileName?.toLowerCase().includes(lowerQuery) ||
                capsule.reasoning?.problemContext?.toLowerCase().includes(lowerQuery) ||
                capsule.reasoning?.chosenApproach?.toLowerCase().includes(lowerQuery) ||
                capsule.code?.toLowerCase().includes(lowerQuery) ||
                capsule.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
            );
        });
    }

    deleteCapsule(id) {
        const capsule = this.capsules.get(id);
        if (capsule) {
            // Remove from project's capsule list
            const project = this.projects.get(capsule.projectId);
            if (project && project.capsules) {
                project.capsules = project.capsules.filter(cId => cId !== id);
                this.projects.set(capsule.projectId, project);
            }

            this.capsules.delete(id);
            return true;
        }
        return false;
    }

    // Project operations
    saveProject(project) {
        const id = project.id || uuidv4();
        const fullProject = {
            ...project,
            id,
            createdAt: project.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            capsules: project.capsules || []
        };

        this.projects.set(id, fullProject);
        return fullProject;
    }

    getProject(id) {
        return this.projects.get(id);
    }

    getAllProjects() {
        return Array.from(this.projects.values())
            .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    }

    deleteProject(id) {
        // Delete all associated capsules
        const capsules = this.getCapsulesByProject(id);
        capsules.forEach(capsule => this.capsules.delete(capsule.id));

        return this.projects.delete(id);
    }

    // Stats
    getStats(projectId) {
        const capsules = this.getCapsulesByProject(projectId);

        const tagCounts = {};
        const decisionTypes = {};

        capsules.forEach(capsule => {
            // Count tags
            if (capsule.tags) {
                capsule.tags.forEach(tag => {
                    tagCounts[tag] = (tagCounts[tag] || 0) + 1;
                });
            }

            // Count decision types
            if (capsule.decisionType) {
                decisionTypes[capsule.decisionType] = (decisionTypes[capsule.decisionType] || 0) + 1;
            }
        });

        return {
            totalCapsules: capsules.length,
            tagCounts,
            decisionTypes,
            recentCapsules: capsules.slice(0, 5)
        };
    }
}

export default new StorageService();
