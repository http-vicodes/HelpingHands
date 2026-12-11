import { useEffect } from 'react'
import { X } from 'lucide-react'

function formatDate(value) {
    if (!value) return 'Unavailable'

    const date = new Date(value.replace(' ', 'T'))
    if (Number.isNaN(date.getTime())) return 'Unavailable'

    return new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(date)
}

function formatTime(value) {
    if (!value) return 'Unavailable'

    const date = new Date(value.replace(' ', 'T'))
    if (Number.isNaN(date.getTime())) return 'Unavailable'

    return new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(date)
}

const OpportunityDetailsPopUp = ({
    opportunity,
    categoryBadgeClasses,
    currentApplicants,
    isLoaded,
    isSignedIn,
    isApplying,
    hasApplied,
    isOpen,
    applicationMessage,
    applicationError,
    onClose,
    onApply,
}) => {
    useEffect(() => {
        function handleKeyDown(event) {
            if (event.key === 'Escape') onClose()
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [onClose])

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                aria-labelledby="opportunity-details-title"
                aria-modal="true"
                className="relative max-h-full w-full max-w-xl overflow-y-auto rounded-xl bg-white p-6 shadow-xl sm:p-8"
                role="dialog"
            >
                <button
                    aria-label="Close opportunity details"
                    className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-1 text-stone-500 hover:bg-white"
                    onClick={onClose}
                    type="button"
                >
                    <X size={20} />
                </button>

                <p className={`mb-3 w-fit rounded-full border px-3 py-1 text-xs font-semibold ${categoryBadgeClasses}`}>
                    {opportunity.sector_name}
                </p>
                <h2 className="pr-8 text-xl font-bold" id="opportunity-details-title">
                    {opportunity.name}
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                    {opportunity.organisation}
                </p>
                {opportunity.description && (
                    <p className="mt-4 text-sm leading-6 text-stone-700">{opportunity.description}</p>
                )}

                <dl className="mt-5 text-sm">
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Date</dt>
                        <dd className="flex-1 text-stone-800">{formatDate(opportunity.start_datetime)}</dd>
                    </div>
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Time</dt>
                        <dd className="flex-1 text-stone-800">
                            {formatTime(opportunity.start_datetime)} - {formatTime(opportunity.end_datetime)}
                        </dd>
                    </div>
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Location</dt>
                        <dd className="flex-1 text-stone-800">{opportunity.location || 'Unavailable'}</dd>
                    </div>
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Type</dt>
                        <dd className="flex-1 text-stone-800">{opportunity.type_name || opportunity.type || 'Unavailable'}</dd>
                    </div>
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Hours</dt>
                        <dd className="flex-1 text-stone-800">{opportunity.duration || 'Unavailable'}</dd>
                    </div>
                    {opportunity.skills && (
                        <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                            <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Useful skills</dt>
                            <dd className="flex-1 text-stone-800">
                                {Array.isArray(opportunity.skills)
                                    ? opportunity.skills.join(', ')
                                    : opportunity.skills}
                            </dd>
                        </div>
                    )}
                    <div className="flex items-start gap-3 border-b border-stone-200 py-2">
                        <dt className="w-28 shrink-0 font-medium text-stone-600 sm:w-36">Places</dt>
                        <dd className="flex-1 text-stone-800">
                            {currentApplicants} of {opportunity.capacity} taken
                        </dd>
                    </div>
                </dl>

                {applicationMessage && (
                    <p
                        className={`mt-3 text-sm ${applicationError ? 'text-red-700' : 'text-green-800'}`}
                        role={applicationError ? 'alert' : 'status'}
                    >
                        {applicationMessage}
                    </p>
                )}

                <button
                    className="mt-4 rounded-md bg-green-800 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={
                        !isLoaded ||
                        isApplying ||
                        !isOpen ||
                        hasApplied ||
                        currentApplicants >= Number(opportunity.capacity)
                    }
                    onClick={onApply}
                    type="button"
                >
                    {isApplying
                        ? 'Applying...'
                        : !isOpen
                            ? 'Closed'
                        : hasApplied
                            ? 'Applied'
                            : currentApplicants >= Number(opportunity.capacity)
                                ? 'Full'
                                : isSignedIn
                                    ? 'Apply for this activity'
                                    : 'Sign in to apply'}
                </button>
            </section>
        </div>
    )
}

export default OpportunityDetailsPopUp
