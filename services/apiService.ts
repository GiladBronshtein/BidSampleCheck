import type { FilterState } from '../types';

// IMPORTANT: Replace this with the actual URL of your deployed Google Cloud Function.
const CLOUD_FUNCTION_URL = 'https://YOUR_CLOUD_FUNCTION_URL';

export const fetchSampleJson = async (filters: FilterState): Promise<object> => {
    if (CLOUD_FUNCTION_URL.includes('YOUR_CLOUD_FUNCTION_URL')) {
        throw new Error("The backend Cloud Function URL has not been configured. Please update services/apiService.ts.");
    }
    
    try {
        const response = await fetch(CLOUD_FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(filters),
        });

        if (!response.ok) {
            // Try to get a more specific error message from the backend response body
            const errorBody = await response.json().catch(() => ({ message: response.statusText }));
            throw new Error(errorBody.message || `Request failed with status ${response.status}`);
        }
        
        // Handle cases where the query was successful but returned no data.
        if (response.status === 204) { // No Content
            throw new Error("No results found for the specified criteria.");
        }

        return await response.json();
    } catch (error) {
        console.error("Error fetching from backend API:", error);
        // Re-throw the error to be handled by the component's catch block
        throw error;
    }
};
