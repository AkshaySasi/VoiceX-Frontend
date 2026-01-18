/**
 * API Client for VoiceX Backend
 * 
 * Handles communication with the FastAPI backend for:
 * - LiveKit token generation
 * - User data retrieval
 * - Call summaries
 * - Appointments
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export interface TokenRequest {
    user_id: string;
    room_name?: string;
}

export interface TokenResponse {
    server_url: string;
    token: string;
    room_name: string;
}

export interface CallSummaryResponse {
    id: string;
    user_id: string;
    session_id: string;
    summary: string;
    duration_seconds: number;
    actions_taken: string[];
    created_at: string;
}

export interface AppointmentResponse {
    id: string;
    user_id: string;
    date: string;
    time: string;
    status: string;
    created_at: string;
}

export interface HealthResponse {
    status: string;
    timestamp: string;
    version: string;
}

/**
 * Generate a LiveKit access token for joining a room
 */
export async function getLiveKitToken(userId: string, roomName?: string): Promise<TokenResponse> {
    const response = await fetch(`${API_BASE_URL}/token`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            user_id: userId,
            room_name: roomName,
        } as TokenRequest),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to get token' }));
        throw new Error(error.detail || 'Failed to get LiveKit token');
    }

    return response.json();
}

/**
 * Check if the backend is healthy
 */
export async function checkHealth(): Promise<HealthResponse> {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
        throw new Error('Health check failed');
    }

    return response.json();
}

/**
 * Get call summaries for a user
 */
export async function getUserSummaries(userId: string): Promise<CallSummaryResponse[]> {
    const response = await fetch(`${API_BASE_URL}/summary/${userId}`);

    if (!response.ok) {
        throw new Error('Failed to fetch summaries');
    }

    return response.json();
}

/**
 * Get appointments for a user
 */
export async function getUserAppointments(userId: string): Promise<AppointmentResponse[]> {
    const response = await fetch(`${API_BASE_URL}/appointments/${userId}`);

    if (!response.ok) {
        throw new Error('Failed to fetch appointments');
    }

    return response.json();
}

/**
 * Get a specific session summary
 */
export async function getSessionSummary(sessionId: string): Promise<CallSummaryResponse> {
    const response = await fetch(`${API_BASE_URL}/summary/session/${sessionId}`);

    if (!response.ok) {
        throw new Error('Failed to fetch session summary');
    }

    return response.json();
}
