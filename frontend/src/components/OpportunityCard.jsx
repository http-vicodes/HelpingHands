const OpportunityCard = () => {
    return (
        <div className="flex flex-col p-4 m-6 bg-white w-72">
            <img className="w-64 h-32" src="" alt="This the opportunity's image" />
            <p className="text-xs p-1 border border-green-700 rounded w-24 text-center text-green-800 rounded-full bg-green-50">Category</p>
            <h2 className="text-2xl">Name</h2>
            <p className="text-base text-stone-500">Organisation</p>
            <p className="text-sm">duration</p><p  className="text-sm">spaces left</p>
            <div className="flex mt-8">
                <button className="p-2 rounded-md mr-4 bg-green-50 text-green-800">Details</button>
                <button className="p-2 rounded-md mr-4 bg-green-800 text-white">Apply</button>
            </div>
            

        </div>
    )
}

export default OpportunityCard;