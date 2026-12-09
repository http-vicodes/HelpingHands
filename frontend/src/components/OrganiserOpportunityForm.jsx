import { useState } from 'react'

function datePart(value) {
    return value?.slice(0, 10) ?? ''
}

function timePart(value) {
    return value?.slice(11, 16) ?? ''
}

function getToday() {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${now.getFullYear()}-${month}-${day}`
}

const fieldClass = 'w-full rounded-md border border-stone-300 px-3 py-2 text-sm'

function OrganiserOpportunityForm({
    initialValues,
    sectors,
    types,
    skills,
    onSubmit,
    onCancel,
}) {
    const [values, setValues] = useState(() => ({
        name: initialValues?.name ?? '',
        description: initialValues?.description ?? '',
        location: initialValues?.location ?? '',
        date: datePart(initialValues?.start_datetime),
        startTime: timePart(initialValues?.start_datetime),
        endTime: timePart(initialValues?.end_datetime),
        capacity: initialValues?.capacity ?? '',
        sector_id: initialValues?.sector_id == null ? '' : String(initialValues.sector_id),
        type_id: initialValues?.type_id == null ? '' : String(initialValues.type_id),
        skills: initialValues?.skill_ids
            ? String(initialValues.skill_ids).split(',').filter(Boolean)
            : [],
    }))
    const [error, setError] = useState('')
    const [errorDetails, setErrorDetails] = useState([])
    const [isSaving, setIsSaving] = useState(false)
    const initialDate = datePart(initialValues?.start_datetime)
    const minimumDate = initialDate && initialDate < getToday() ? initialDate : getToday()
    const startMinutes = values.startTime ? values.startTime.split(':').reduce((hours, part) => hours * 60 + Number(part), 0) : null
    const endMinutes = values.endTime ? values.endTime.split(':').reduce((hours, part) => hours * 60 + Number(part), 0) : null
    const duration = startMinutes !== null && endMinutes !== null && endMinutes > startMinutes
        ? ((endMinutes - startMinutes) / 60).toFixed(1)
        : null

    function handleChange(event) {
        const { name, value } = event.target
        setValues((current) => ({ ...current, [name]: value }))
        setError('')
        setErrorDetails([])
    }

    function handleSkillChange(skillId, checked) {
        setValues((current) => ({
            ...current,
            skills: checked
                ? [...current.skills, String(skillId)]
                : current.skills.filter((selectedId) => selectedId !== String(skillId)),
        }))
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')
        setErrorDetails([])

        if (values.endTime <= values.startTime) {
            setError('End time must be later than start time.')
            return
        }

        setIsSaving(true)
        try {
            await onSubmit({
                name: values.name.trim(),
                description: values.description.trim(),
                location: values.location.trim(),
                start_datetime: `${values.date} ${values.startTime}:00`,
                end_datetime: `${values.date} ${values.endTime}:00`,
                capacity: Number(values.capacity),
                sector_id: Number(values.sector_id),
                type_id: Number(values.type_id),
                skills: values.skills.map(Number),
            })
        } catch (submitError) {
            setError(submitError.message || 'Could not save this opportunity.')
            setErrorDetails(Object.values(submitError.details ?? {}))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <form className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6" onSubmit={handleSubmit}>
            <h2 className="mb-1 text-lg font-bold">
                {initialValues ? 'Edit opportunity' : 'Post a new opportunity'}
            </h2>
            <p className="mb-5 text-sm text-stone-500">Share the details volunteers need to decide if it is right for them.</p>

            {error && (
                <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800" role="alert">
                    <p>{error}</p>
                    {errorDetails.length > 0 && (
                        <ul className="mt-1 list-disc pl-5">
                            {errorDetails.map((detail) => <li key={detail}>{detail}</li>)}
                        </ul>
                    )}
                </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
                    Title*
                    <input className={fieldClass} maxLength="100" name="name" onChange={handleChange} required value={values.name} />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium">
                    Category*
                    <select className={fieldClass} name="sector_id" onChange={handleChange} required value={values.sector_id}>
                        <option value="">Choose a category</option>
                        {sectors.map((sector) => <option key={sector.id} value={sector.id}>{sector.name}</option>)}
                    </select>
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium">
                    Location*
                    <input className={fieldClass} maxLength="255" name="location" onChange={handleChange} required value={values.location} />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium">
                    Date*
                    <input className={fieldClass} min={minimumDate} name="date" onChange={handleChange} required type="date" value={values.date} />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label className="flex flex-col gap-1 text-sm font-medium">
                        Start time*
                        <input className={fieldClass} name="startTime" onChange={handleChange} required type="time" value={values.startTime} />
                    </label>
                    <label className="flex flex-col gap-1 text-sm font-medium">
                        End time*
                        <input className={fieldClass} name="endTime" onChange={handleChange} required type="time" value={values.endTime} />
                    </label>
                    <p className="col-span-2 text-xs text-stone-500">
                        {duration ? `Estimated duration: ${duration} hours` : 'End time must be later than start time.'}
                    </p>
                </div>

                <label className="flex flex-col gap-1 text-sm font-medium">
                    Places available*
                    <input className={fieldClass} min="1" name="capacity" onChange={handleChange} required type="number" value={values.capacity} />
                </label>

                <label className="flex flex-col gap-1 text-sm font-medium">
                    Opportunity type*
                    <select className={fieldClass} name="type_id" onChange={handleChange} required value={values.type_id}>
                        <option value="">Choose a type</option>
                        {types.map((type) => <option key={type.id} value={type.id}>{type.type}</option>)}
                    </select>
                </label>

                <fieldset className="sm:col-span-2">
                    <legend className="mb-2 text-sm font-medium">Useful skills</legend>
                    <div className="flex max-h-40 flex-wrap gap-2 overflow-y-auto rounded-md border border-stone-200 p-3">
                        {skills.map((skill) => (
                            <label key={skill.id} className="flex items-center gap-2 rounded-full bg-stone-50 px-3 py-1.5 text-sm">
                                <input
                                    checked={values.skills.includes(String(skill.id))}
                                    className="accent-green-700"
                                    onChange={(event) => handleSkillChange(skill.id, event.target.checked)}
                                    type="checkbox"
                                />
                                {skill.name}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
                    Description*
                    <textarea className={fieldClass} maxLength="5000" name="description" onChange={handleChange} required rows="4" value={values.description} />
                </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
                <button className="rounded-md bg-green-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={isSaving} type="submit">
                    {isSaving ? 'Saving...' : initialValues ? 'Save changes' : 'Post opportunity'}
                </button>
                {onCancel && (
                    <button className="rounded-md border border-stone-300 px-4 py-2 text-sm font-medium" onClick={onCancel} type="button">
                        Cancel
                    </button>
                )}
            </div>
        </form>
    )
}

export default OrganiserOpportunityForm
