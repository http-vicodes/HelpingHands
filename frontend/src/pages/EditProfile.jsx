import { Link, useNavigate } from 'react-router'
import { useAuth } from '@clerk/react'
import useApi from '../../hooks/useApi.js'
import { updateProfile } from '../../api/HelpingHandsApi.js'
import ProfileForm from '../components/ProfileForm'

const EditProfile = () => {
    return <EditProfileForm />
}

const EditProfileForm = () => {
    const navigate = useNavigate()
    const profileResult = useApi('/profile.php')
    const { getToken } = useAuth()

    async function handleSave(profile) {
        const token = await getToken()
        await updateProfile(profile, token)
        navigate('/profile', {
            replace: true,
            state: {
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