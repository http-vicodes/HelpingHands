import { Link, useNavigate } from 'react-router'
import { useAuth } from '@clerk/react'
import useApi from '../../hooks/useApi.js'
import { updateProfile } from '../../api/HelpingHandsApi.js'
import ProfileForm from '../components/ProfileForm'

const EditProfile = () => {
    const profileResult = useApi('/profile.php', { authenticated: true })

    if (profileResult.loading) {
        return <p className="p-12">Loading your profile...</p>
    }

    if (profileResult.error) {
        return (
            <div className="p-12" role="alert">
                <p>{profileResult.error.status === 404
                    ? 'No saved profile was found. Create a profile first.'
                    : profileResult.error.message}</p>
                <Link className="text-green-800 underline" to="/profile">Go to My Profile</Link>
            </div>
        )
    }

    return <EditProfileForm profile={profileResult.data} />
}

const EditProfileForm = ({ profile }) => {
    const { getToken } = useAuth()
    const navigate = useNavigate()

    async function handleSave(updatedProfile) {
        await updateProfile(updatedProfile, getToken)
        navigate('/profile', {
            replace: true,
            state: { notice: 'Your profile was successfully updated.' }
        })
    }

    return (
        <div className="flex flex-col p-12 pl-72 pr-72">
            <h1 className="text-2xl font-nunito font-bold mb-5">Edit profile</h1>
            <ProfileForm
                initialValues={profile}
                onSave={handleSave}
                submitLabel="Update Profile"
            />
            <Link className="text-sm text-green-800 underline mt-4" to="/profile">Cancel</Link>
        </div>
    )
}

export default EditProfile
