import { useState } from 'react'
import useApi from '../../hooks/useApi.js'

const ProfileForm = ({ onSave, initialValues = null, submitLabel = 'Save Profile' }) => {
    const skillsResult = useApi('/skills.php')
    const sectorsResult = useApi('/sectors.php')
    const typesResult = useApi('/opportunity-types.php')
    const skillOptions = skillsResult.data ?? []
    const sectorOptions = sectorsResult.data ?? []
    const typeOptions = typesResult.data ?? []

    const [errors, setErrors] = useState({})
    const [values, setValues] = useState(() => ({
        name: initialValues?.name ?? '',
        email: initialValues?.email ?? '',
        university: initialValues?.university ?? '',
        location: initialValues?.location ?? '',
        interests: (initialValues?.interests ?? []).map(String),
        skills: (initialValues?.skills ?? []).map(String),
        availability: initialValues?.availability ?? [],
        type_preference_id: initialValues?.type_preference_id == null
            ? ''
            : String(initialValues.type_preference_id),
    }))

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target

        setValues(values => {
            if (type !== 'checkbox') {
            return { ...values, [name]: value }
            }

            return {
            ...values,
            [name]: checked
                ? [...values[name], value]
                : values[name].filter(item => item !== value),
            }
        })
    }
    /**
     * 
     * Profile form server side validation. Returns an object with the problems, or an empty object if there are no problems.
     */
    function validate(profile) {
        const problems = {}

        const name = profile.name.trim()
        if (!name) {
            problems.name = 'Name is required'
        }
        const location = profile.location.trim()
        if (!location) {
            problems.location = 'Location is required'
        }
        const interests = profile.interests
        if (!interests || interests.length === 0) {
            problems.interests = 'At least one interest is required'
        }
        const availability = profile.availability
        if (!availability || availability.length === 0) {
            problems.availability = 'At least one availability day is required'
        }
        return problems
    }
        
    async function handleSubmit(event) {
        event.preventDefault();
        const profile = { ...values }
        const found = validate(profile)
        setErrors(found)
                if (Object.keys(found).length > 0) {
            return
        }

        try {
            await onSave(profile)
        } catch (error) {
            setErrors({ submit: error.message })
        }
    }

    const hasErrors = Object.keys(errors).length > 0
    return (
        <form className="bg-white p-8 flex flex-col rounded-lg" onSubmit={handleSubmit}>
            {hasErrors && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md mb-4">
                    <p className="font-bold">Please correct the following errors:</p>
                    <ul className="list-disc pl-5">
                        {Object.values(errors).map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}
            <h1 className="text-xl font-nunito font-bold mb-2">Your details</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="name">Full name*</label>
                    <input onChange={handleChange} value={values.name} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="name" name="name" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="email">Email</label>
                    <input onChange={handleChange} value={values.email} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="email" name="email" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="university">University/College</label>
                    <input onChange={handleChange} value={values.university} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="university" name="university" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="location">Preferred location *</label>
                    <input onChange={handleChange} value={values.location} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="location" name="location" type="text"/>
                </div>
            </div>

            <fieldset className="mt-3">
                <legend className="text-base font-medium">Interests*</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    {sectorsResult.loading && <p className="text-sm text-stone-500">Loading interests...</p>}
                    {sectorsResult.error && <p className="text-sm text-red-700" role="alert">{sectorsResult.error.message}</p>}
                    {!sectorsResult.loading && !sectorsResult.error && sectorOptions.length === 0 && (
                        <p className="text-sm text-stone-500">No interests available.</p>
                    )}
                    {sectorOptions.map(sector => (
                        <label key={sector.id} className="flex border rounded-full p-2">
                            <input
                                checked={values.interests.includes(String(sector.id))}
                                onChange={handleChange}
                                type="checkbox"
                                name="interests"
                                value={String(sector.id)}
                            />
                            <span className="text-sm font-semibold ml-2">{sector.name}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <fieldset className="mt-3">
                <legend className="text-base font-medium">Skills</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    {values.skills.map(skillId => {
                        const skill = skillOptions.find(option => String(option.id) === skillId)
                        return (
                            <span key={skillId} className="inline-flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-800">
                                {skill ? skill.name : skillId}
                                <button
                                    className="rounded-full px-1 hover:bg-green-100"
                                    type="button"
                                    aria-label={`Remove ${skill ? skill.name : 'skill'}`}
                                    onClick={() => setValues(current => ({
                                        ...current,
                                        skills: current.skills.filter(selectedId => selectedId !== skillId),
                                    }))}
                                >
                                    &times;
                                </button>
                            </span>
                        )
                    })}
                </div>

                <details className="relative mt-2">
                    <summary className="flex w-full cursor-pointer list-none items-center justify-between rounded-md border border-stone-200 px-3 py-2 text-sm text-stone-500">
                        <span>{values.skills.length ? 'Add or remove skills' : 'Select your skills'}</span>
                        <span aria-hidden="true">▾</span>
                    </summary>
                    <div className="absolute z-10 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-stone-200 bg-white p-2 shadow-lg">
                        {skillsResult.loading && <p className="px-2 py-2 text-sm text-stone-500">Loading skills...</p>}
                        {skillsResult.error && <p className="px-2 py-2 text-sm text-red-700" role="alert">{skillsResult.error.message}</p>}
                        {!skillsResult.loading && !skillsResult.error && skillOptions.length === 0 && (
                            <p className="px-2 py-2 text-sm text-stone-500">No skills available.</p>
                        )}
                        {skillOptions.map(skill => (
                            <label key={skill.id} className="flex cursor-pointer items-center rounded px-2 py-2 text-sm hover:bg-stone-50">
                                <input
                                    checked={values.skills.includes(String(skill.id))}
                                    className="accent-green-700"
                                    name="skills"
                                    onChange={handleChange}
                                    type="checkbox"
                                    value={String(skill.id)}
                                />
                                <span className="ml-2">{skill.name}</span>
                            </label>
                        ))}
                    </div>
                </details>
            </fieldset>

            <fieldset className="mt-3">
                <legend className="text-base font-medium">Availability*</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Monday')} onChange={handleChange} type="checkbox" name="availability" value="Monday" />
                        <span className="text-sm font-semibold ml-2">Monday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Tuesday')} onChange={handleChange} type="checkbox" name="availability" value="Tuesday" />
                        <span className="text-sm font-semibold ml-2">Tuesday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Wednesday')} onChange={handleChange} type="checkbox" name="availability" value="Wednesday" />
                        <span className="text-sm font-semibold ml-2">Wednesday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Thursday')} onChange={handleChange} type="checkbox" name="availability" value="Thursday" />
                        <span className="text-sm font-semibold ml-2">Thursday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Friday')} onChange={handleChange} type="checkbox" name="availability" value="Friday" />
                        <span className="text-sm font-semibold ml-2">Friday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Saturday')} onChange={handleChange} type="checkbox" name="availability" value="Saturday" />
                        <span className="text-sm font-semibold ml-2">Saturday</span>
                    </label>
                    <label className="flex border rounded-full p-2">
                        <input checked={values.availability.includes('Sunday')} onChange={handleChange} type="checkbox" name="availability" value="Sunday" />
                        <span className="text-sm font-semibold ml-2">Sunday</span>
                    </label>
                </div>
            </fieldset>

            <fieldset className="mt-3">
                <legend className="text-sm font-medium">Preferred volunteering type</legend>
                <div className="flex flex-wrap gap-2 mt-2">
                    {typesResult.loading && <p className="text-sm text-stone-500">Loading volunteering types...</p>}
                    {typesResult.error && <p className="text-sm text-red-700" role="alert">{typesResult.error.message}</p>}
                    {!typesResult.loading && !typesResult.error && typeOptions.length === 0 && (
                        <p className="text-sm text-stone-500">No volunteering types available.</p>
                    )}
                    {typeOptions.map(type => (
                        <label key={type.id} className="flex border rounded-full p-2">
                            <input
                                checked={values.type_preference_id === String(type.id)}
                                onChange={handleChange}
                                type="radio"
                                name="type_preference_id"
                                value={String(type.id)}
                            />
                            <span className="text-sm font-semibold ml-2">{type.type}</span>
                        </label>
                    ))}
                </div>
            </fieldset>

            <button className="text-white bg-green-700 p-3 rounded-md mt-4" type="submit">{submitLabel}</button>
        </form>
    )
}

export default ProfileForm