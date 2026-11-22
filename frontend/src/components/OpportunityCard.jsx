const OpportunityCard = () => {
    return (
        <div className="flex flex-col p-4 bg-white w-full rounded-xl border border-stone-200">
            <img className="w-full h-32 object-cover border border-stone-300 rounded-md" src="" alt="This the opportunity's image" />
            <p className="text-xs p-1 mt-3 border border-green-700 rounded w-24 text-center text-green-800 rounded-full bg-green-50">Category</p>
            <h2 className="text-base font-bold mt-2">Name</h2>
            <p className="text-xs text-stone-500">Organisation</p>

            <div className="flex flex-col gap-1 mt-3 text-sm">
                <p>date</p>
                <p>location</p>
                <p>duration · spaces left</p>
            </div>

            <p className="text-xs bg-red-50 text-red-900 rounded-md p-2 mt-3">
                Suggested because...
            </p>

            <div className="flex gap-2 mt-auto pt-4">
                <button className="px-4 py-2 rounded-md text-sm font-medium bg-green-50 text-green-800">Details</button>
                <button className="px-4 py-2 rounded-md text-sm font-semibold bg-green-900 text-white">Apply</button>
            </div>
        </div>
    )
}

export default OpportunityCard;