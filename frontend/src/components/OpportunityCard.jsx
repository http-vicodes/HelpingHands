import { Calendar, MapPin, Clock } from 'lucide-react'
import { useAuth, useUser } from '@clerk/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { createApplication } from '../../api/HelpingHandsApi.js'
import animalsImage from '../assets/images/animals-nature-animal-wildlife-wild-zoo-fur-658072-pxhere.com?url'
import communityImage from '../assets/images/community-hand-tree-grass-group-people-plant-954284-pxhere.com?url'
import educationImage from '../assets/images/education-apple-book-plant-fruit-flower-food-1109949-pxhere.com?url'
import elderlyCareImage from '../assets/images/elderlycare-man-black-and-white-vehicle-sitting-black-monochrome-858183-pxhere.com?url'
import environmentImage from '../assets/images/environment-landscape-tree-nature-grass-horizon-cloud-1018450-pxhere.com?url'
import healthImage from '../assets/images/health-caucasian-coat-doctor-employees-female-health-1446749-pxhere.com?url'
import OpportunityDetailsPopUp from './OpportunityDetailsPopUp'

const categoryPresentations = {
    animals: {
        image: animalsImage,
        badgeClasses: 'border-yellow-600 bg-yellow-50 text-yellow-800',
    },
    community: {
        image: communityImage,
        badgeClasses: 'border-gray-500 bg-gray-100 text-gray-700',
    },
    education: {
        image: educationImage,
        badgeClasses: 'border-red-600 bg-red-50 text-red-800',
    },
    elderlycare: {
        image: elderlyCareImage,
        badgeClasses: 'border-purple-600 bg-purple-50 text-purple-800',
    },
    environment: {
        image: environmentImage,
        badgeClasses: 'border-green-700 bg-green-50 text-green-800',
    },
    health: {
        image: healthImage,
        badgeClasses: 'border-blue-600 bg-blue-50 text-blue-800',
    },
}

function getCategoryPresentation(sectorName) {
    const categoryKey = String(sectorName ?? '').toLowerCase().replace(/[^a-z]/g, '')
    return categoryPresentations[categoryKey] ?? {
        image: null,
        badgeClasses: 'border-stone-300 bg-stone-50 text-stone-700',
    }
}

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
    const categoryPresentation = getCategoryPresentation(opportunity.sector_name)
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
                {categoryPresentation.image ? (
                    <img
                        alt={`${opportunity.sector_name} volunteer opportunity`}
                        className="h-32 w-full rounded-md border border-stone-300 object-cover"
                        decoding="async"
                        loading="lazy"
                        src={categoryPresentation.image}
                    />
                ) : (
                    <div className="flex h-32 w-full items-center justify-center rounded-md border border-stone-300 bg-stone-50 text-sm text-stone-500">
                        Image unavailable
                    </div>
                )}
                <p className={`mt-3 w-fit rounded-full border px-3 py-1 text-center text-xs font-medium ${categoryPresentation.badgeClasses}`}>
                    {opportunity.sector_name}
                </p>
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
                    categoryBadgeClasses={categoryPresentation.badgeClasses}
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