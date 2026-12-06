import { Link, useNavigate } from 'react-router'
import useApi from '../../hooks/useApi.js'
import { updateProfile } from '../../api/HelpingHandsApi.js'
import ProfileForm from '../components/ProfileForm'

const EditProfile = () => {
    const profileId = sessionStorage.getItem('profileId')

    if (!profileId) {
        return (
            <div className="p-12" role="alert">
                <p>No saved profile was found. Create a profile first.</p>
                <Link className="text-green-800 underline" to="/profile">Go to My Profile</Link>
            </div>
        )
    }

    return <EditProfileForm profileId={profileId} />
}

const EditProfileForm = ({ profileId }) => {
    const navigate = useNavigate()
    const profileResult = useApi(`/profile.php?id=${encodeURIComponent(profileId)}`)

    async function handleSave(profile) {
        await updateProfile(profileId, profile)
        navigate('/profile', {
            replace: true,
            state: {
                savedProfile: { ...profile, id: Number(profileId) },
                notice: 'Your profile was successfully updated.'
            }
        })
    }

    return (
        <div className="flex flex-col p-12 pl-72 pr-72">
            <h1 className="text-2xl font-nunito font-bold mb-5">Edit profile</h1>
            {profileResult.loading && <p>Loading your profile...</p>}
            {profileResult.error && (
                <div className="text-sm text-red-800 bg-red-100 p-3 rounded-md mb-5" role="alert">
                    <p>{profileResult.error.status === 404
                        ? 'No profile was found. Create one from My Profile first.'
                        : profileResult.error.message}</p>
                </div>
            )}
            {profileResult.data && (
                <ProfileForm
                    initialValues={profileResult.data}
                    onSave={handleSave}
                    submitLabel="Update Profile"
                />
            )}
            <Link className="text-sm text-green-800 underline mt-4" to="/profile">Cancel</Link>
        </div>
    )
}

export default EditProfile
