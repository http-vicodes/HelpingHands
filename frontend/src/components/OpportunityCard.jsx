import { Calendar, MapPin, Clock } from 'lucide-react'
import { useAuth, useUser } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { createApplication } from '../../api/HelpingHandsApi.js'
import OpportunityDetailsPopUp from './OpportunityDetailsPopUp'

const OpportunityCard = ({ opportunity, showMatchReport = false }) => {
    const [showDetails, setShowDetails] = useState(false)
    const [isApplying, setIsApplying] = useState(false)
    const [applicationStatus, setApplicationStatus] = useState('')
    const [submittedApplicantCount, setSubmittedApplicantCount] = useState(null)
    const [applicationMessage, setApplicationMessage] = useState('')
    const [applicationError, setApplicationError] = useState(false)
    const { getToken } = useAuth()
    const { isLoaded, isSignedIn, user } = useUser()
    const navigate = useNavigate()
    const capacity = Number(opportunity.capacity)
    const applicantCountFromServer = Number(opportunity.current_applicants) || 0
    const isOpen = opportunity.is_open === undefined || Number(opportunity.is_open) === 1
    const serverHasApplied = opportunity.has_applied === true || Number(opportunity.has_applied) === 1
    const hasApplied = serverHasApplied || applicationStatus === 'submitted' || applicationStatus === 'already_applied'
    const currentApplicants = serverHasApplied
        ? applicantCountFromServer
        : submittedApplicantCount ?? applicantCountFromServer
    const placesLeft = Math.max(capacity - currentApplicants, 0)

    async function handleApply() {
        if (!isLoaded || isApplying) return

        if (!isSignedIn) {
            navigate('/sign-in')
            return
        }

        setIsApplying(true)
        setApplicationMessage('')
        setApplicationError(false)

        try {
            const application = await createApplication(opportunity.id, getToken, user?.fullName ?? '')
            setApplicationStatus('submitted')
            setSubmittedApplicantCount(Number(application.current_applicants))
            setApplicationMessage('Your application has been submitted.')
        } catch (error) {
            if (error.code === 'already_applied') {
                setApplicationStatus('already_applied')
            }
            if (error.code === 'opportunity_full') {
                setApplicationStatus('full')
            }
            if (error.code === 'opportunity_closed') {
                setApplicationStatus('closed')
            }
            if (error.details?.current_applicants !== undefined) {
                setSubmittedApplicantCount(Number(error.details.current_applicants))
            }
            setApplicationError(true)
            setApplicationMessage(error.message || 'Could not submit your application.')
        } finally {
            setIsApplying(false)
        }
    }

    const applyButtonLabel = isApplying
        ? 'Applying...'
        : !isOpen || applicationStatus === 'closed'
            ? 'Closed'
        : hasApplied
            ? 'Applied'
            : placesLeft === 0
                ? 'Full'
                : isSignedIn
                    ? 'Apply'
                    : 'Sign in to apply'

    return (
        <>
            <div className="flex flex-col p-4 bg-white w-full rounded-xl border border-stone-200">
                <img className="w-full h-32 object-cover border border-stone-300 rounded-md" src="" alt="This the opportunity's image" />
                <p className="text-xs p-1 mt-3 border border-green-700 rounded w-24 text-center text-green-800 rounded-full bg-green-50">{opportunity.sector_name}</p>
                <h2 className="text-base font-bold mt-2">{opportunity.name}</h2>
                <p className="text-xs text-stone-500">{opportunity.organisation}</p>

                <div className="flex flex-col gap-1 mt-3 text-sm">
                    <p className="flex items-center gap-2">
                        <Calendar size={16} className="shrink-0 text-stone-500" />
                        {opportunity.formatted_date_time}
                    </p>
                    <p className="flex items-center gap-2">
                        <MapPin size={16} className="shrink-0 text-stone-500" />
                        {opportunity.location}
                    </p>
                    <p className="flex items-center gap-2">
                        <Clock size={16} className="shrink-0 text-stone-500" />
                        {opportunity.duration} · {currentApplicants} of {capacity} taken
                    </p>
                </div>

                {showMatchReport && opportunity.matching_reasons?.length > 0 && (
                    <div className="text-xs bg-red-50 text-red-900 rounded-md p-2 mt-3">
                        <p className="font-semibold">Suggested because:</p>
                        <ul className="list-disc pl-4 mt-1">
                            {opportunity.matching_reasons.map((reason) => (
                                <li key={reason}>{reason}</li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="flex gap-2 mt-auto pt-4">
                    <button
                        className="px-4 py-2 rounded-md text-sm font-medium bg-green-50 text-green-800"
                        onClick={() => setShowDetails(true)}
                        type="button"
                    >
                        Details
                    </button>
                    <button
                        className="px-4 py-2 rounded-md text-sm font-semibold bg-green-900 text-white disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!isLoaded || isApplying || !isOpen || hasApplied || placesLeft === 0}
                        onClick={handleApply}
                        type="button"
                    >
                        {applyButtonLabel}
                    </button>
                </div>
                {applicationMessage && (
                    <p
                        className={`mt-3 text-sm ${applicationError ? 'text-red-700' : 'text-green-800'}`}
                        role={applicationError ? 'alert' : 'status'}
                    >
                        {applicationMessage}
                    </p>
                )}
            </div>
            {showDetails && (
                <OpportunityDetailsPopUp
                    applicationError={applicationError}
                    applicationMessage={applicationMessage}
                    currentApplicants={currentApplicants}
                    hasApplied={hasApplied}
                    isApplying={isApplying}
                    isLoaded={isLoaded}
                    isOpen={isOpen && applicationStatus !== 'closed'}
                    isSignedIn={isSignedIn}
                    opportunity={opportunity}
                    onApply={handleApply}
                    onClose={() => setShowDetails(false)}
                />
            )}
        </>
    )
}

export default OpportunityCard;