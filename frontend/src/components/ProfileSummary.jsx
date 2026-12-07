import { useUser } from '@clerk/react'
import useApi from '../../hooks/useApi.js'

function getSelectedLabels(ids, options, labelKey) {
    if (!Array.isArray(ids) || ids.length === 0) {
        return 'None selected'
    }

    return ids.map((id) => {
        const option = options.find((item) => String(item.id) === String(id))
        return option ? option[labelKey] : String(id)
    }).join(', ')
}

function getOptionStatus(result, ids, labelKey) {
    if (result.loading) {
        return 'Loading...'
    }
    if (result.error) {
        return `Could not load options: ${result.error.message}`
    }
    return getSelectedLabels(ids, result.data ?? [], labelKey)
}

const ProfileSummary = ({ profile, onEdit, onDelete, deleting = false }) => {
    const { user } = useUser()
    const sectorsResult = useApi('/sectors.php')
    const skillsResult = useApi('/skills.php')
    const typesResult = useApi('/opportunity-types.php')
    const selectedType = (typesResult.data ?? []).find(
        (type) => String(type.id) === String(profile.type_preference_id)
    )

    return (
        <section className="bg-white p-8 rounded-lg" aria-labelledby="profile-summary-heading">
            <h2 id="profile-summary-heading" className="text-xl font-nunito font-bold mb-4">Profile summary</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                    <dt className="font-semibold">Name</dt>
                    <dd>{profile.name}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Email</dt>
                    <dd>{user?.primaryEmailAddress?.emailAddress ?? 'Not available'}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Location</dt>
                    <dd>{profile.location}</dd>
                </div>
                <div>
                    <dt className="font-semibold">University/College</dt>
                    <dd>{profile.university || 'Not provided'}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Interests</dt>
                    <dd>{getOptionStatus(sectorsResult, profile.interests, 'name')}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Skills</dt>
                    <dd>{getOptionStatus(skillsResult, profile.skills, 'name')}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Availability</dt>
                    <dd>{getSelectedLabels(profile.availability, [], 'name')}</dd>
                </div>
                <div>
                    <dt className="font-semibold">Preferred volunteering type</dt>
                    <dd>
                        {typesResult.loading
                            ? 'Loading...'
                            : typesResult.error
                                ? `Could not load options: ${typesResult.error.message}`
                                : selectedType?.type ?? 'Not specified'}
                    </dd>
                </div>
            </dl>
            <div className="flex gap-3 mt-6">
                <button
                    className="px-4 py-2 rounded-md text-sm font-medium bg-green-50 text-green-800"
                    onClick={onEdit}
                    type="button"
                >
                    Edit profile
                </button>
                <button
                    className="px-4 py-2 rounded-md text-sm font-medium bg-red-50 text-red-800 disabled:opacity-50"
                    disabled={deleting}
                    onClick={onDelete}
                    type="button"
                >
                    {deleting ? 'Deleting...' : 'Delete profile'}
                </button>
            </div>
        </section>
    )
}

export default ProfileSummary