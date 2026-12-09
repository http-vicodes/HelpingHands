import { useState } from 'react'
import { useAuth } from '@clerk/react'
import { BriefcaseBusiness, CalendarDays, Clock3, UsersRound } from 'lucide-react'
import {
    confirmApplicationHours,
    createOpportunity,
    createOrganisation,
    deleteOpportunity,
    reviewApplication,
    updateOpportunity,
} from '../../api/HelpingHandsApi.js'
import useApi from '../../hooks/useApi.js'
import OrganiserOpportunityForm from '../components/OrganiserOpportunityForm.jsx'

function formatDate(value) {
    if (!value) return 'Date unavailable'
    const [year, month, day] = value.slice(0, 10).split('-').map(Number)
    return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    }).format(new Date(year, month - 1, day))
}

function formatTime(value) {
    return value?.slice(11, 16) ?? ''
}

function hasEnded(value) {
    return Boolean(value) && new Date(value.replace(' ', 'T')) <= new Date()
}

function OrganiserSetup({ onCreate, isSaving }) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [error, setError] = useState('')
    const [errorDetails, setErrorDetails] = useState([])

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setErrorDetails([])
        try {
            await onCreate({ name: name.trim(), description: description.trim() })
        } catch (submitError) {
            setError(submitError.message || 'Could not create your organiser profile.')
            setErrorDetails(Object.values(submitError.details ?? {}))
        }
    }

    return (
        <form className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
            <h2 className="text-xl font-bold">Set up your organisation</h2>
            <p className="mb-5 mt-1 text-sm text-stone-600">
                Add your charity details to post opportunities and manage volunteers.
            </p>
            {error && (
                <div className="mb-4 text-sm text-red-700" role="alert">
                    <p>{error}</p>
                    {errorDetails.map((detail) => <p key={detail}>{detail}</p>)}
                </div>
            )}
            <label className="mb-4 flex flex-col gap-1 text-sm font-medium">
                Organisation name*
                <input
                    className="rounded-md border border-stone-300 px-3 py-2"
                    maxLength="255"
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                />
            </label>
            <label className="mb-5 flex flex-col gap-1 text-sm font-medium">
                About your organisation
                <textarea
                    className="rounded-md border border-stone-300 px-3 py-2"
                    maxLength="2000"
                    onChange={(event) => setDescription(event.target.value)}
                    rows="3"
                    value={description}
                />
            </label>
            <button className="rounded-md bg-green-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={isSaving} type="submit">
                {isSaving ? 'Creating...' : 'Create organiser profile'}
            </button>
        </form>
    )
}

function StatusBadge({ status }) {
    const styles = {
        pending: 'bg-amber-100 text-amber-800',
        accepted: 'bg-green-100 text-green-800',
        rejected: 'bg-stone-100 text-stone-600',
    }

    return (
        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status] ?? 'bg-stone-100 text-stone-700'}`}>
            {status}
        </span>
    )
}

function OrganiserDashboardPage() {
    const { getToken } = useAuth()
    const dashboard = useApi('/organiser.php', { authenticated: true })
    const [selectedOpportunityId, setSelectedOpportunityId] = useState(null)
    const [editingOpportunity, setEditingOpportunity] = useState(null)
    const [isSaving, setIsSaving] = useState(false)
    const [notice, setNotice] = useState('')
    const [noticeIsError, setNoticeIsError] = useState(false)
    const [hoursByApplication, setHoursByApplication] = useState({})
    const [newFormVersion, setNewFormVersion] = useState(0)

    const organisation = dashboard.data?.organisation ?? null
    const opportunities = dashboard.data?.opportunities ?? []
    const selectedOpportunity = opportunities.find(
        (opportunity) => Number(opportunity.id) === Number(selectedOpportunityId),
    ) ?? opportunities[0] ?? null
    const applicantsPath = selectedOpportunity
        ? `/applications.php?opportunity_id=${selectedOpportunity.id}`
        : '/organiser.php'
    const applicantsResult = useApi(applicantsPath, { authenticated: true })
    const applicants = Array.isArray(applicantsResult.data) ? applicantsResult.data : []

    function showNotice(message, isError = false) {
        setNotice(message)
        setNoticeIsError(isError)
    }

    async function handleCreateOrganisation(values) {
        setIsSaving(true)
        try {
            await createOrganisation(values, getToken)
            await dashboard.reload()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleOpportunitySave(values) {
        setIsSaving(true)
        setNotice('')
        try {
            if (editingOpportunity) {
                await updateOpportunity(editingOpportunity.id, values, getToken)
                setEditingOpportunity(null)
                showNotice('Opportunity updated.')
            } else {
                const created = await createOpportunity(values, getToken)
                setSelectedOpportunityId(created.id)
                setNewFormVersion((current) => current + 1)
                showNotice('Opportunity posted.')
            }
            await dashboard.reload()
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDeleteOpportunity(opportunity) {
        if (!window.confirm(`Delete "${opportunity.name}"? This cannot be undone.`)) return

        setIsSaving(true)
        setNotice('')
        try {
            await deleteOpportunity(opportunity.id, getToken)
            if (Number(selectedOpportunityId) === Number(opportunity.id)) {
                setSelectedOpportunityId(null)
            }
            setEditingOpportunity(null)
            showNotice('Opportunity deleted.')
            await dashboard.reload()
        } catch (error) {
            showNotice(error.message, true)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleReview(application, status) {
        setIsSaving(true)
        setNotice('')
        try {
            await reviewApplication(application.application_id, status, getToken)
            showNotice(`Application ${status}.`)
            await Promise.all([dashboard.reload(), applicantsResult.reload()])
        } catch (error) {
            showNotice(error.message || 'Could not update this application.', true)
        } finally {
            setIsSaving(false)
        }
    }

    async function handleConfirmHours(application) {
        const hours = Number(
            hoursByApplication[application.application_id] ?? Number(application.scheduled_hours).toFixed(2),
        )
        if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
            showNotice('Enter hours greater than 0 and no more than 24.', true)
            return
        }

        setIsSaving(true)
        setNotice('')
        try {
            await confirmApplicationHours(application.application_id, hours, getToken)
            showNotice('Volunteer hours confirmed.')
            await Promise.all([dashboard.reload(), applicantsResult.reload()])
        } catch (error) {
            showNotice(error.message || 'Could not confirm volunteer hours.', true)
        } finally {
            setIsSaving(false)
        }
    }

    if (dashboard.loading) {
        return <p className="mx-auto max-w-6xl px-4 py-12 text-sm text-stone-600">Loading organiser dashboard...</p>
    }

    if (dashboard.error) {
        return (
            <div className="mx-auto max-w-6xl px-4 py-12">
                <p className="text-sm text-red-700" role="alert">{dashboard.error.message}</p>
                <button className="mt-3 text-sm font-semibold text-green-800 underline" onClick={dashboard.reload} type="button">
                    Try again
                </button>
            </div>
        )
    }

    if (!organisation) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-12">
                <OrganiserSetup onCreate={handleCreateOrganisation} isSaving={isSaving} />
            </div>
        )
    }

    const summary = dashboard.data.summary ?? {}
    const stats = [
        { label: 'Opportunities posted', value: summary.opportunities_posted, Icon: BriefcaseBusiness },
        { label: 'Applications to review', value: summary.applications_to_review, Icon: UsersRound },
        { label: 'Volunteers booked', value: summary.volunteers_booked, Icon: CalendarDays },
        { label: 'Hours volunteered', value: Number(summary.hours_volunteered ?? 0).toFixed(1), Icon: Clock3 },
    ]

    return (
        <div className="mx-auto max-w-6xl px-4 pb-14 font-nunito">
            <header className="py-10">
                <p className="mb-1 text-sm font-semibold text-green-800">Organiser dashboard</p>
                <h1 className="text-3xl font-bold">{organisation.name}</h1>
                {organisation.description && <p className="mt-2 max-w-2xl text-sm text-stone-600">{organisation.description}</p>}
                <p className="mt-2 text-sm text-stone-500">Manage your opportunities, applications and volunteer hours.</p>
            </header>

            {notice && (
                <p className={`mb-5 rounded-md p-3 text-sm ${noticeIsError ? 'bg-red-50 text-red-800' : 'bg-green-50 text-green-800'}`} role={noticeIsError ? 'alert' : 'status'}>
                    {notice}
                </p>
            )}

            <section aria-label="Organisation summary" className="mb-8 grid grid-cols-2 gap-3 md:grid-cols-4">
                {stats.map(({ label, value, Icon }) => (
                    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm" key={label}>
                        <Icon aria-hidden="true" className="mb-3 text-green-800" size={20} />
                        <p className="text-2xl font-bold text-green-900">{value ?? 0}</p>
                        <p className="text-xs text-stone-600">{label}</p>
                    </div>
                ))}
            </section>

            <section className="mb-8 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-bold">Your opportunities</h2>
                        <p className="text-sm text-stone-500">Select an opportunity to review its applicants.</p>
                    </div>
                </div>
                {opportunities.length === 0 ? (
                    <p className="rounded-md bg-stone-50 p-4 text-sm text-stone-600">You have not posted any opportunities yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-max text-left text-sm">
                            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                                <tr>
                                    <th className="py-3 pr-4 font-semibold">Opportunity</th>
                                    <th className="px-3 py-3 font-semibold">Date</th>
                                    <th className="px-3 py-3 font-semibold">Places</th>
                                    <th className="px-3 py-3 font-semibold">Applicants</th>
                                    <th className="py-3 pl-3 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {opportunities.map((opportunity) => (
                                    <tr
                                        className={`border-b border-stone-100 ${Number(selectedOpportunity?.id) === Number(opportunity.id) ? 'bg-green-50/60' : ''}`}
                                        key={opportunity.id}
                                    >
                                        <td className="py-3 pr-4">
                                            <button
                                                className="text-left font-semibold text-green-900 hover:underline"
                                                onClick={() => setSelectedOpportunityId(Number(opportunity.id))}
                                                type="button"
                                            >
                                                {opportunity.name}
                                            </button>
                                            <p className="text-xs text-stone-500">{opportunity.sector_name} · {opportunity.location}</p>
                                        </td>
                                        <td className="px-3 py-3">
                                            {formatDate(opportunity.start_datetime)}
                                            <span className="block text-xs text-stone-500">
                                                {formatTime(opportunity.start_datetime)} - {formatTime(opportunity.end_datetime)}
                                            </span>
                                        </td>
                                        <td className="px-3 py-3">{opportunity.capacity}</td>
                                        <td className="px-3 py-3">
                                            {opportunity.applicant_count} / {opportunity.capacity}
                                        </td>
                                        <td className="py-3 pl-3">
                                            <div className="flex gap-2">
                                                <button
                                                    className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-semibold hover:bg-stone-50"
                                                    onClick={() => setEditingOpportunity(opportunity)}
                                                    type="button"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="rounded-md bg-red-700 px-2.5 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                                                    disabled={Number(opportunity.total_applications) > 0 || isSaving}
                                                    onClick={() => handleDeleteOpportunity(opportunity)}
                                                    title={Number(opportunity.total_applications) > 0 ? 'Cannot delete an opportunity with application history.' : 'Delete opportunity'}
                                                    type="button"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <section className="mb-8 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4">
                    <h2 className="text-lg font-bold">
                        Applicants{selectedOpportunity ? ` for ${selectedOpportunity.name}` : ''}
                    </h2>
                    <p className="text-sm text-stone-500">
                        {applicants.length} {applicants.length === 1 ? 'application' : 'applications'}
                    </p>
                </div>

                {applicantsResult.error && (
                    <p className="mb-3 text-sm text-red-700" role="alert">{applicantsResult.error.message}</p>
                )}
                {applicantsResult.loading && selectedOpportunity && (
                    <p className="text-sm text-stone-500">Loading applicants...</p>
                )}
                {!applicantsResult.loading && !applicantsResult.error && applicants.length === 0 && (
                    <p className="rounded-md bg-stone-50 p-4 text-sm text-stone-600">
                        {selectedOpportunity ? 'No applicants yet for this opportunity.' : 'Post an opportunity to start receiving applications.'}
                    </p>
                )}
                {!applicantsResult.loading && applicants.length > 0 && (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-max text-left text-sm">
                            <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                                <tr>
                                    <th className="py-3 pr-4 font-semibold">Volunteer</th>
                                    <th className="px-3 py-3 font-semibold">Skills</th>
                                    <th className="px-3 py-3 font-semibold">Location</th>
                                    <th className="px-3 py-3 font-semibold">Status</th>
                                    <th className="py-3 pl-3 font-semibold">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {applicants.map((application) => (
                                    <tr className="border-b border-stone-100" key={application.application_id}>
                                        <td className="py-3 pr-4">
                                            <p className="font-semibold">{application.name || 'Volunteer'}</p>
                                            <p className="text-xs text-stone-500">Applied {formatDate(application.applied_at)}</p>
                                        </td>
                                        <td className="px-3 py-3 text-stone-600">{application.skills || 'Not provided'}</td>
                                        <td className="px-3 py-3 text-stone-600">{application.location || 'Not provided'}</td>
                                        <td className="px-3 py-3"><StatusBadge status={application.status} /></td>
                                        <td className="py-3 pl-3">
                                            <div className="flex flex-wrap gap-2">
                                                {application.status === 'pending' && (
                                                    <>
                                                        <button
                                                            className="rounded-md bg-green-800 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
                                                            disabled={isSaving}
                                                            onClick={() => handleReview(application, 'accepted')}
                                                            type="button"
                                                        >
                                                            Accept
                                                        </button>
                                                        <button
                                                            className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-semibold disabled:opacity-50"
                                                            disabled={isSaving}
                                                            onClick={() => handleReview(application, 'rejected')}
                                                            type="button"
                                                        >
                                                            Decline
                                                        </button>
                                                    </>
                                                )}
                                                {application.status === 'accepted' && application.hours_confirmed_at && (
                                                    <span className="text-xs font-medium text-green-800">
                                                        {Number(application.hours_volunteered).toFixed(1)} hours confirmed
                                                    </span>
                                                )}
                                                {application.status === 'accepted' && !application.hours_confirmed_at && hasEnded(application.end_datetime) && (
                                                    <>
                                                        <label className="sr-only" htmlFor={`hours-${application.application_id}`}>Hours volunteered</label>
                                                        <input
                                                            className="w-20 rounded-md border border-stone-300 px-2 py-1 text-xs"
                                                            id={`hours-${application.application_id}`}
                                                            max="24"
                                                            min="0.01"
                                                            onChange={(event) => setHoursByApplication((current) => ({
                                                                ...current,
                                                                [application.application_id]: event.target.value,
                                                            }))}
                                                            step="0.25"
                                                            type="number"
                                                            value={hoursByApplication[application.application_id] ?? Number(application.scheduled_hours).toFixed(2)}
                                                        />
                                                        <button
                                                            className="rounded-md bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50"
                                                            disabled={isSaving}
                                                            onClick={() => handleConfirmHours(application)}
                                                            type="button"
                                                        >
                                                            Confirm hours
                                                        </button>
                                                    </>
                                                )}
                                                {application.status === 'accepted' && !application.hours_confirmed_at && !hasEnded(application.end_datetime) && (
                                                    <span className="text-xs text-stone-500">Hours can be confirmed after the event.</span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            <OrganiserOpportunityForm
                initialValues={editingOpportunity}
                key={editingOpportunity?.id ?? `new-${newFormVersion}`}
                onCancel={editingOpportunity ? () => setEditingOpportunity(null) : null}
                onSubmit={handleOpportunitySave}
                sectors={dashboard.data.sectors ?? []}
                skills={dashboard.data.skills ?? []}
                types={dashboard.data.opportunity_types ?? []}
            />
        </div>
    )
}

export default OrganiserDashboardPage
