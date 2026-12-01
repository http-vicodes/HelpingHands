import { API_URL } from '../config.js'

// An error from the API, or from trying to reach it
// status is the HTTP status coded, or 0 if there was no response at all.
// details holds the messages for each field that failed validation
export class ApiError extends Error {
    constructor(message, status, details) {
        super(message)
        this.status = status
        this.details = details
    }
}

// Send one request. Returns the data from the response, or throws an ApiError.
export async function request(path, options = {}, token = null) {
    let response 
    try {
        // Sends the request. It only fails (throws) if there is no response at all: the
        // server is down, offline, or the browser blocked the response. Then status is
        // 0.
        const headers = { ...options.headers }
        if (token) {
            headers.Authorization = `Bearer ${token}`
        }
        response = await fetch(API_URL + path, { ...options, headers })
    } catch {
        throw new ApiError('Could not reach the server. Check that the API is running.', 0)
    }

    // 204 No content (a successful DELETE) has no body to read.
    if (response.status === 204 ) {
        return null
    }

    let body = null 
    try {
        body = await response.json() // await response.json() Reads the body as JSON. If it is empty or not JSON, body stays null.
    } catch {
        // The body is empty or is not JSON: body stays null
    }

    if (!response.ok) {
        throw new ApiError(
            body?.error ?? `The server replied with status ${response.status}.`,
            response.status,
            body?.details,
        )
    }
    if (body === null) {
        throw new ApiError('The server sent a reply that is not JSON.', response.status)
    }
    return body
}

const JSON_HEADERS = { 'Content-Type': 'application/json'}

export function createProfile(profile, token) {
    return request('/profile.php', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify(profile)
    }, token)
}

export function updateProfile(profile, token) {
    return request('/profile.php', {
        method: 'PUT',
        headers: JSON_HEADERS,
        body: JSON.stringify(profile)
    }, token)
}   

export function deleteProfile(token) {
    return request('/profile.php', { method: 'DELETE' }, token)
}

export function createOpportunity(opportunity) {
    return request('/opportunities.php', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify(opportunity)
    })
}

export function updateOpportunity(id, opportunity) {
    return request(`/opportunities.php?id=${id}`, {
        method: 'PUT',
        headers: JSON_HEADERS,
        body: JSON.stringify(opportunity)
    })
}

export function deleteOpportunity(id) {
    return request(`/opportunities.php?id=${id}`, {method: 'DELETE'})
}