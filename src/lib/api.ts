import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchApi(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
    };

    // Client-side auto-attach token if not present
    if (typeof window !== 'undefined' && !(headers as any)['Authorization']) {
        const token = Cookies.get('token');
        if (token) {
            (headers as any)['Authorization'] = `Bearer ${token}`;
        }
    } else if (typeof window === 'undefined' && !(headers as any)['Authorization']) {
        // Server-side: Get token from headers
        try {
            const { cookies } = await import('next/headers');
            const cookieStore = cookies();
            const token = cookieStore.get('token')?.value;
            if (token) {
                (headers as any)['Authorization'] = `Bearer ${token}`;
            }
        } catch (e) {
            // next/headers might not be available in all contexts, ignore
        }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Something went wrong' }));
        throw new Error(error.message || 'API request failed');
    }

    // Handle empty responses (like 204 No Content) safely
    const text = await response.text();
    return text ? JSON.parse(text) : {};
}

export async function fetchApiFormData(endpoint: string, formData: FormData, method = 'POST', token?: string) {
    const headers: any = {};
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    } else if (typeof window !== 'undefined') {
        const storedToken = Cookies.get('token');
        if (storedToken) {
            headers['Authorization'] = `Bearer ${storedToken}`;
        }
    } else {
        // Server-side
        try {
            const { cookies } = await import('next/headers');
            const cookieStore = cookies();
            const serverToken = cookieStore.get('token')?.value;
            if (serverToken) {
                headers['Authorization'] = `Bearer ${serverToken}`;
            }
        } catch (e) {
            // ignore
        }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        method,
        body: formData,
        headers, 
        // Don't set Content-Type header for FormData, browser will do it with boundary
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Something went wrong' }));
        throw new Error(error.message || 'API request failed');
    }

    return response.json();
}
