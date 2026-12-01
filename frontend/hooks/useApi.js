import { useEffect, useState } from 'react'
import { request } from '../api/HelpingHandsApi.js'

// Loads data from the API when a page appears, and again if the path changes.
function useApi(path) {
    const [attempt, setAttempt] = useState(0)
    const [result, setResult] = useState(null)
    /**
     * Runs after the page is drawn, and again whenever path or 
     * attempt changes.
     */
    useEffect(() => {
        let ignore = false
        
        /**
         * Sends the request, then stores the data or the error.
         */
        request(path)
            .then((data) => {
                if (!ignore) setResult({ path, attempt, data, error: null })
            })
            .catch((error) => {
                if (!ignore) setResult({ path, attempt, data: null, error })
            })

        // Runs before the next effect, or when the page goes away.
        return () => {
            ignore = true
        }
    }, [path, attempt])

    /**
     * A stored result only counts if it answers the current request.
     * 
     * loading is not stored. It is what remains when there is no answer
     * for the current path and attempt: a value worked out while drawing.
     * */ 
    const current = result !== null && result.path && path && result.attempt === attempt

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