import Search from "../components/Search"
import OpportunityCard from "../components/OpportunityCard"
import useApi from "../../hooks/useApi.js"
import { useSearchParams } from 'react-router'
import { useState } from "react"
import { useUser } from '@clerk/react'


const FindOpportunities = () => {
    const [searchParams, setSearchParams] = useSearchParams()
    const [hideFull, setHideFull] = useState(false)
    const [showBestMatches, setShowBestMatches] = useState(false)
    const { isSignedIn, user } = useUser()
    const profileResult = useApi('/profile.php', { authenticated: true })
    const canShowBestMatches = isSignedIn
        && user?.unsafeMetadata?.accountType === 'student'
        && Boolean(profileResult.data)
    const requestParams = new URLSearchParams(searchParams)
    requestParams.delete('profile_id')
    if (showBestMatches) {
        requestParams.set('best_matches', 'true')
    } else {
        requestParams.delete('best_matches')
    }
    const queryString = requestParams.toString()
    const requestPath = `/opportunities.php${queryString ? `?${queryString}` : ''}`
    const { data, error, loading, reload } = useApi(requestPath, {
        authenticated: showBestMatches || Boolean(isSignedIn),
    })
    const opportunities = Array.isArray(data) ? data : []
    const displayedOpportunities = hideFull
        ? opportunities.filter((opportunity) => Number(opportunity.capacity) > 0)
        : opportunities

    function handleChange(event) {
        const { name, value } = event.target;
        setSearchParams((prev) => {
            const newParams = new URLSearchParams(prev);
            if (value.trim() === '') {
                newParams.delete(name);
            } else {
                newParams.set(name, value.trim());
            }
            return newParams;
        });
    }

    function handleReset() {
        setSearchParams(new URLSearchParams());
        setHideFull(false)
        setShowBestMatches(false)
    }

    function handleBestMatchesChange(event) {
        if (!canShowBestMatches) {
            window.alert('Please log in as a volunteer and complete your profile before using opportunity matching.')
            return
        }

        setShowBestMatches(event.target.checked)
    }

    return <div className="font-nunito max-w-6xl mx-auto px-4 pb-14">
        <div className="py-14">
            <h1 className="text-4xl font-nunito font-bold mb-2">Find opportunities</h1>
            <p className="text-base font-nunito text-stone-500">Search and filter to find something that suits you</p>
        </div>
        <Search
            handleChange={handleChange}
            handleReset={handleReset}
            searchParams={searchParams}
            hideFull={hideFull}
            onHideFullChange={(event) => setHideFull(event.target.checked)}
            showBestMatches={showBestMatches}
            onBestMatchesChange={handleBestMatchesChange}
        />
        <p className="text-xs text-stone-500 mt-6">
            {loading ? "Loading opportunities..." : `${displayedOpportunities.length} opportunities found`}
        </p>
        {error && (
            <div className="mt-3 text-sm text-red-700" role="alert">
                <p>{error.message}</p>
                <button className="mt-2 underline" onClick={reload} type="button">Try again</button>
            </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-3">
            {!loading && !error && displayedOpportunities.length === 0 && (
                <p className="text-sm text-stone-500">No opportunities found.</p>
            )}
            {displayedOpportunities.map((opportunity) => (
                <OpportunityCard
                    key={opportunity.id}
                    opportunity={opportunity}
                    showMatchReport={showBestMatches}
                />
            ))}
        </div>
    </div>
}

export default FindOpportunities