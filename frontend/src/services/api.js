import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response?.data || error.message);
        return Promise.reject(error);
    }
);

export const capsuleAPI = {
    // Create a new capsule
    create: async (capsuleData) => {
        const response = await api.post('/capsules', capsuleData);
        return response.data;
    },

    // Get all capsules for a project
    getByProject: async (projectId, search = '') => {
        const response = await api.get(`/capsules/${projectId}`, {
            params: { search }
        });
        return response.data;
    },

    // Get a specific capsule
    getById: async (id) => {
        const response = await api.get(`/capsules/detail/${id}`);
        return response.data;
    },

    // Delete a capsule
    delete: async (id) => {
        const response = await api.delete(`/capsules/${id}`);
        return response.data;
    }
};

export const queryAPI = {
    // Query the system
    ask: async (queryData) => {
        const response = await api.post('/query', queryData);
        return response.data;
    },

    // Check if refactor is safe
    suggestRefactor: async (refactorData) => {
        const response = await api.post('/query/suggest-refactor', refactorData);
        return response.data;
    }
};

export const projectAPI = {
    // Create a new project
    create: async (projectData) => {
        const response = await api.post('/projects', projectData);
        return response.data;
    },

    // Get all projects
    getAll: async () => {
        const response = await api.get('/projects');
        return response.data;
    },

    // Get a specific project
    getById: async (id) => {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    },

    // Get project stats
    getStats: async (id) => {
        const response = await api.get(`/projects/${id}/stats`);
        return response.data;
    },

    // Delete a project
    delete: async (id) => {
        const response = await api.delete(`/projects/${id}`);
        return response.data;
    }
};

export const healthAPI = {
    check: async () => {
        const response = await api.get('/health');
        return response.data;
    }
};

export default api;
