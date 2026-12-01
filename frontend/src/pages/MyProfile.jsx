import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@clerk/react'
import useApi from '../../hooks/useApi.js'
import ProfileForm from '../components/ProfileForm'
import ProfileSummary from '../components/ProfileSummary'
import { createProfile, deleteProfile } from '../../api/HelpingHandsApi.js'

const MyProfile = () => {
    const location = useLocation()
    const navigate = useNavigate()
    const profileResult = useApi('/profile.php')
    const { getToken } = useAuth()
    const [notice, setNotice] = useState(location.state?.notice ?? '')
    const [actionError, setActionError] = useState('')
    const [deleting, setDeleting] = useState(false)

    async function handleSave(profile) {
        const token = await getToken()
        await createProfile(profile, token)
        profileResult.reload()
        setNotice('Your profile was successfully created.')
        setActionError('')
    }

    async function handleDelete() {
        if (!window.confirm('Delete your profile and account details? Your email will be available to use again.')) {
            return
        }

        setDeleting(true)
        setActionError('')
        try {
            const token = await getToken()
            await deleteProfile(token)
            profileResult.reload()
            setNotice('Your profile was deleted. You can create a new profile below.')
        } catch (error) {
            setActionError(error.message)
        } finally {
            setDeleting(false)
        }
    }

    const profile = profileResult.data
    const profileError = profileResult.error && profileResult.error.status !== 404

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
        ) : profileError ? (
            <div className="text-sm text-red-800 bg-red-100 p-3 rounded-md" role="alert">
                <p>{profileResult.error.message}</p>
                <button className="mt-2 underline" onClick={profileResult.reload} type="button">Try again</button>
            </div>
        ) : profile ? (
            <ProfileSummary
                profile={profile}
                onEdit={() => navigate('/editprofile')}
                onDelete={handleDelete}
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

export default MyProfile