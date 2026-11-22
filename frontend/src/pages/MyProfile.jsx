import ProfileForm from '../components/ProfileForm'
const MyProfile = () => {
    return <div className="flex flex-col p-12 pl-72 pr-72">
        <h1 className="text-2xl font-nunito font-bold mb-2">My profile</h1>
        <p className="text-xs font-nunito text-stone-500 mb-5">Tell us what you care about and when you are free, so we can suggest the right activities.</p>
        <div className="text-sm text-green-800 bg-green-100 p-3 rounded-md border-l-6 border-green-800 mb-5">
            Your account is read! Finish your profile below so we can match you with activities.
        </div>
        <ProfileForm />
    </div>
}

export default MyProfile