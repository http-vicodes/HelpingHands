import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import useApi from '../../hooks/useApi.js'
import ProfileForm from '../components/ProfileForm'
import ProfileSummary from '../components/ProfileSummary'
import { createProfile, deleteProfile } from '../../api/HelpingHandsApi.js'

const MyProfile = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const [savedProfile, setSavedProfile] = useState(location.state?.savedProfile ?? null)
    const [notice, setNotice] = useState(location.state?.notice ?? '')
    const [actionError, setActionError] = useState('')
    const [deleting, setDeleting] = useState(false)

    async function handleSave(profile) {
        const createdProfile = await createProfile(profile)
        sessionStorage.setItem('profileId', String(createdProfile.id))
        setSavedProfile({ ...profile, id: createdProfile.id })
        setNotice('Your profile was successfully created.')
        setActionError('')
    }

    async function handleDelete(profileId) {
        if (!window.confirm('Delete your profile and account details? Your email will be available to use again.')) {
            return
        }

        setDeleting(true)
        setActionError('')
        try {
            await deleteProfile(profileId)
            sessionStorage.removeItem('profileId')
            setSavedProfile(null)
            setNotice('Your profile was deleted. You can create a new profile below.')
        } catch (error) {
            setActionError(error.message)
        } finally {
            setDeleting(false)
        }
    }

    const profileId = sessionStorage.getItem('profileId')

    return <div className="flex flex-col p-12 pl-72 pr-72">
        <h1 className="text-2xl font-nunito font-bold mb-2">My profile</h1>
        {notice && (
            <div className="text-sm text-green-800 bg-green-100 p-3 rounded-md border-l-6 border-green-800 mb-5" role="status">
                {notice}
            </div>
        )}
        {actionError && (
            <div className="text-sm text-red-800 bg-red-100 p-3 rounded-md border-l-6 border-red-800 mb-5" role="alert">
                {actionError}
            </div>
        )}
        {savedProfile ? (
            <ProfileSummary
                profile={savedProfile}
                onEdit={() => navigate('/editprofile')}
                onDelete={() => handleDelete(savedProfile.id)}
                deleting={deleting}
            />
        ) : profileId ? (
            <SavedProfileSummary
                profileId={profileId}
                onEdit={() => navigate('/editprofile')}
                onDelete={() => handleDelete(profileId)}
                deleting={deleting}
            />
        ) : (
            <>
                <p className="text-xs font-nunito text-stone-500 mb-5">Tell us what you care about and when you are free, so we can suggest the right activities.</p>
                <div className="text-sm text-green-800 bg-green-100 p-3 rounded-md border-l-6 border-green-800 mb-5">
                    Your account is read! Finish your profile below so we can match you with activities.
                </div>
                <ProfileForm onSave={handleSave} />
            </>
        )}
    </div>
}

function SavedProfileSummary({ profileId, onEdit, onDelete, deleting }) {
    const profileResult = useApi(`/profile.php?id=${encodeURIComponent(profileId)}`)

    if (profileResult.loading) {
        return <p>Loading your profile...</p>
    }

    if (profileResult.error) {
        return (
            <div className="text-sm text-red-800 bg-red-100 p-3 rounded-md" role="alert">
                <p>{profileResult.error.message}</p>
                <button className="mt-2 underline" onClick={profileResult.reload} type="button">Try again</button>
            </div>
        )
    }

    return (
        <ProfileSummary
            profile={profileResult.data}
            onEdit={onEdit}
            onDelete={onDelete}
            deleting={deleting}
        />
    )
}

export default MyProfile
