import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { request } from '../api/HelpingHandsApi.js'

// Loads data from the API when a page appears, and again if the path changes.
function useApi(path, { authenticated = false } = {}) {
    const { getToken, isLoaded } = useAuth()
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState(null)
    /**
     * Runs after the page is drawn, and again whenever path or 
     * attempt changes.
     */
    useEffect(() => {
        if (!isLoaded) {
            return undefined
        }

        let ignore = false

        async function load() {
            try {
                const token = authenticated ? await getToken() : null
                const options = token
                    ? { headers: { Authorization: `Bearer ${token}` } }
                    : {}
                const data = await request(path, options)
                if (!ignore) setResult({ path, attempt, data, error: null })
            } catch (error) {
                if (!ignore) setResult({ path, attempt, data: null, error })
            }
        }

        load()

        // Runs before the next effect, or when the page goes away.
        return () => {
            ignore = true
        }
    }, [path, attempt, getToken, isLoaded, authenticated])

    /**
     * A stored result only counts if it answers the current request.
     * 
     * loading is not stored. It is what remains when there is no answer
     * for the current path and attempt: a value worked out while drawing.
     * */ 
    const current = result !== null && result.path === path && result.attempt === attempt

    return {
        data: current ? result.data : null,
        error: current ? result.error : null,
        loading: !current,
        /**
         * 
         * Changing attempt runs the effect again: 
         * this is the “Try again” button
         */
        reload: () => setAttempt(attempt + 1), 
    }
}

export default useApi