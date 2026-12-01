import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { request } from '../api/HelpingHandsApi.js'

// Loads data from the API when a page appears, and again if the path changes.
function useApi(path) {
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState(null)
    const { getToken, isLoaded, isSignedIn, userId } = useAuth()
    /**
     * Runs after the page is drawn, and again whenever path or 
     * attempt changes.
     */
    useEffect(() => {
        if (!isLoaded) {
            return
        }

        let ignore = false
        
        async function load() {
            try {
                const token = isSignedIn ? await getToken() : null
                const data = await request(path, {}, token)
                if (!ignore) setResult({ path, attempt, userId, isSignedIn, data, error: null })
            } catch (error) {
                if (!ignore) setResult({ path, attempt, userId, isSignedIn, data: null, error })
            }
        }

        load()

        // Runs before the next effect, or when the page goes away.
        return () => {
            ignore = true
        }
    }, [path, attempt, getToken, isLoaded, isSignedIn, userId])

    /**
     * A stored result only counts if it answers the current request.
     * 
     * loading is not stored. It is what remains when there is no answer
     * for the current path and attempt: a value worked out while drawing.
     * */ 
    const current = isLoaded &&
        result !== null &&
        result.path === path &&
        result.attempt === attempt &&
        result.userId === userId &&
        result.isSignedIn === isSignedIn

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