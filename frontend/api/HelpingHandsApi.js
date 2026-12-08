import { API_URL } from '../config.js'

// An error from the API, or from trying to reach it
// status is the HTTP status coded, or 0 if there was no response at all.
// details holds validation errors or additional context from the API.
export class ApiError extends Error {
    constructor(message, status, details, code) {
        super(message)
        this.status = status
        this.details = details
        this.code = code
    }
}

// Send one request. Returns the data from the response, or throws an ApiError.
export async function request(path, options = {}) {
    let response 
    try {
        // Sends the request. It only fails (throws) if there is no response at all: the
        // server is down, offline, or the browser blocked the response. Then status is
        // 0.
        response = await fetch(API_URL + path, options)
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
            body?.code,
        )
    }
    if (body === null) {
        throw new ApiError('The server sent a reply that is not JSON.', response.status)
    }
    return body
}

const JSON_HEADERS = { 'Content-Type': 'application/json'}

async function authenticatedProfileRequest(path, method, profile, getToken) {
    const token = await getToken()
    if (!token) {
        throw new ApiError('Please sign in to manage your profile.', 401)
    }

    return request(path, {
        method,
        headers: {
            ...JSON_HEADERS,
            Authorization: `Bearer ${token}`,
        },
        ...(profile ? { body: JSON.stringify(profile) } : {}),
    })
}

export function createProfile(profile, getToken) {
    return authenticatedProfileRequest('/profile.php', 'POST', profile, getToken)
}

export function updateProfile(profile, getToken) {
    return authenticatedProfileRequest('/profile.php', 'PUT', profile, getToken)
}

export function deleteProfile(getToken) {
    return authenticatedProfileRequest('/profile.php', 'DELETE', null, getToken)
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

export async function createApplication(opportunityId, getToken) {
    const token = await getToken()
    if (!token) {
        throw new ApiError('Please sign in to apply for an opportunity.', 401)
    }

    return request('/applications.php', {
        method: 'POST',
        headers: {
            ...JSON_HEADERS,
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ opportunity_id: opportunityId }),
    })
}