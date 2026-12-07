import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@clerk/react'
import useApi from '../../hooks/useApi.js'
import ProfileForm from '../components/ProfileForm'
import ProfileSummary from '../components/ProfileSummary'
import { createProfile, deleteProfile } from '../../api/HelpingHandsApi.js'

const MyProfile = () => {
    const { getToken } = useAuth()
    const location = useLocation()
    const navigate = useNavigate()
    const profileResult = useApi('/profile.php', { authenticated: true })
    const [notice, setNotice] = useState(location.state?.notice ?? '')
    const [actionError, setActionError] = useState('')
    const [deleting, setDeleting] = useState(false)

    async function handleSave(profile) {
        try {
            await createProfile(profile, getToken)
            setNotice('Your profile was successfully created.')
            setActionError('')
            profileResult.reload()
        } catch (error) {
            setActionError(error.message)
        }
    }

    async function handleDelete() {
        if (!window.confirm('Delete your profile and saved details? You can create a new profile later.')) {
            return
        }

        setDeleting(true)
        setActionError('')
        try {
            await deleteProfile(getToken)
            setNotice('Your profile was deleted. You can create a new profile below.')
            profileResult.reload()
        } catch (error) {
            setActionError(error.message)
        } finally {
            setDeleting(false)
        }
    }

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
        {profileResult.loading ? (
            <p>Loading your profile...</p>
        ) : profileResult.data ? (
            <ProfileSummary
                profile={profileResult.data}
                onEdit={() => navigate('/editprofile')}
                onDelete={handleDelete}
                deleting={deleting}
            />
        ) : profileResult.error?.status === 404 ? (
            <>
                <p className="text-xs font-nunito text-stone-500 mb-5">Tell us what you care about and when you are free, so we can suggest the right activities.</p>
                <div className="text-sm text-green-800 bg-green-100 p-3 rounded-md border-l-6 border-green-800 mb-5">
                    Your account is ready. Finish your profile below so we can match you with activities.
                </div>
                <ProfileForm onSave={handleSave} />
            </>
        ) : profileResult.error ? (
            <div className="text-sm text-red-800 bg-red-100 p-3 rounded-md" role="alert">
                <p>{profileResult.error.message}</p>
                <button className="mt-2 underline" onClick={profileResult.reload} type="button">Try again</button>
            </div>
        ) : null}
    </div>
}

export default MyProfile
