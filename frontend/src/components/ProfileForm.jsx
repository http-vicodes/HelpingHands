import { useState } from 'react'

const ProfileForm = () => {
    [values, setValues] = useState({
        name: '',
        email: '',
        university: '',
        location: '',
        interests: '',
        skills: '',
        availability: '',
        types: '',
        
    })
    
    function handleSubmit(event) {
        event.preventDefault();
        const form = event.target;
        const formData = new FormData(form);
        const query = formData.get
    }
    return (
        <form className="bg-white p-8 flex flex-col rounded-lg" onSubmit={handleSubmit}>
            <h1 className="text-xl font-nunito font-bold mb-2">Your details</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="name">Full name*</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="name" name="name" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="email">Email</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="email" name="email" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="university">University/College</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="university" name="university" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="location">Preferred location *</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="location" name="location" type="text"/>
                </div>
            </div>

            <fieldset className="mt-3">
                <legend className="text-base font-medium">Interests*</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Environment" />
                        <span className="text-sm font-semibold ml-2">Environment</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Education" />
                        <span className="text-sm font-semibold ml-2">Education</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Community" />
                        <span className="text-sm font-semibold ml-2">Community</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Animals" />
                        <span className="text-sm font-semibold ml-2">Animals</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Elderly Care" />
                        <span className="text-sm font-semibold ml-2">Elderly Care</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="interests" value="Health" />
                        <span className="text-sm font-semibold ml-2">Health</span>
                    </label>
                </div>
            </fieldset>

            <div className="flex flex-col mt-3">
                <label className="text-xs font-semibold mb-1" htmlFor="skills">Skills</label>
                <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="skills" name="skills" type="text"/>
            </div>

            <fieldset className="mt-3">
                <legend className="text-base font-medium">Availability</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Monday" />
                        <span className="text-sm font-semibold ml-2">Monday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Tuesday" />
                        <span className="text-sm font-semibold ml-2">Tuesday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Wednesday" />
                        <span className="text-sm font-semibold ml-2">Wednesday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Thursday" />
                        <span className="text-sm font-semibold ml-2">Thursday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Friday" />
                        <span className="text-sm font-semibold ml-2">Friday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Saturday" />
                        <span className="text-sm font-semibold ml-2">Saturday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="availability" value="Sunday" />
                        <span className="text-sm font-semibold ml-2">Sunday</span>
                    </label>
                </div>
            </fieldset>

            <fieldset className="mt-3">
                <legend className="text-sm font-medium">Preferred volunteering types</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="types" value="One-off events" />
                        <span className="text-sm font-semibold ml-2">One-off events</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="types" value="Regular weekly" />
                        <span className="text-sm font-semibold ml-2">Regular weekly</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input type="checkbox" name="types" value="Online / remote" />
                        <span className="text-sm font-semibold ml-2">Online / remote</span>
                    </label>
                </div>
            </fieldset>

            <button className="text-white bg-green-700 p-3 rounded-md mt-4" type="submit">Save Profile</button>
        </form>
    )
}

export default ProfileForm