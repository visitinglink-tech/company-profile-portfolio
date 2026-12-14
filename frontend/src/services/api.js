import { getApiUrl } from './config';

const API_URL = getApiUrl();

async function fetchData(endpoint, options = {}) {
    const fullUrl = `${API_URL}${endpoint}`;
    console.log('API Request:', fullUrl, options.method || 'GET');
    
    // Create an AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    try {
        const response = await fetch(fullUrl, {
            ...options,
            signal: controller.signal,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        });

        clearTimeout(timeoutId);
        console.log('API Response status:', response.status, response.statusText);

        if (!response.ok) {
            let errorText = '';
            try {
                errorText = await response.text();
            } catch (e) {
                errorText = 'Could not read error response';
            }
            console.error('API Error response:', errorText);
            throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
        }

        const data = await response.json();
        console.log('API Response data type:', Array.isArray(data) ? 'array' : typeof data, 'length:', Array.isArray(data) ? data.length : 'N/A');
        return data;
    } catch (error) {
        clearTimeout(timeoutId);
        console.error('Error fetching data:', error);
        console.error('Error details:', {
            message: error.message,
            name: error.name,
            endpoint: fullUrl,
            isAbort: error.name === 'AbortError'
        });
        
        if (error.name === 'AbortError') {
            throw new Error('Request timeout: The server took too long to respond');
        }
        
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            throw new Error(`Network error: Could not connect to backend at ${fullUrl}. Make sure the backend server is running on http://localhost:5000`);
        }
        
        throw error;
    }
}

export async function getProjects(fields = null) {
    const params = new URLSearchParams();
    params.set('activeOnly', 'true');
    if (fields && fields.length > 0) {
        params.set('fields', fields.join(','));
    }
    return fetchData(`/projects?${params.toString()}`);
}

export async function createProject(projectData) {
    return fetchData('/projects', {
        method: 'POST',
        body: JSON.stringify(projectData),
    });
}

export async function updateProject(id, projectData) {
    return fetchData(`/projects/${id}`, {
        method: 'PUT',
        body: JSON.stringify(projectData),
    });
}

export async function deleteProject(id) {
    return fetchData(`/projects/${id}`, {
        method: 'DELETE',
    });
}

export async function getProjectById(id) {
    return fetchData(`/projects/${id}?activeOnly=true`);
}

export async function searchProjects(query) {
    return fetchData(`/projects/search?q=${encodeURIComponent(query)}`);
}