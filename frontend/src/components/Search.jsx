import useApi from '../../hooks/useApi.js'

const Search = ({
    handleChange,
    handleReset,
    searchParams,
    hideFull,
    onHideFullChange,
    showBestMatches,
    onBestMatchesChange,
    canShowBestMatches,
}) => {
    const sectorsResult = useApi('/sectors.php')
    
    return (
       <form className="flex flex-col bg-white p-8 border border-stone-200 rounded-xl w-full" onReset={handleReset}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="search">Search</label>
                    <input onChange={handleChange} value={searchParams.get('search') ?? ''} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="search" name="search" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="category">Category</label>
                    <select onChange={handleChange} value={searchParams.get('category') ?? ''} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm bg-white" id="category" name="category">
                        <option value="">All categories</option>
                        {sectorsResult.data?.map((sector) => (
                            <option key={sector.id} value={sector.id}>
                                {sector.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="location">Location</label>
                    <input onChange={handleChange} value={searchParams.get('location') ?? ''} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="location" name="location" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="date">From date</label>
                    <input onChange={handleChange} value={searchParams.get('date') ?? ''} className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="date" name="date" type="date"/>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
                <label className="flex items-center border border-stone-200 rounded-full px-3 py-2 has-checked:bg-green-50 has-checked:border-green-700">
                    <input
                        checked={showBestMatches}
                        onChange={onBestMatchesChange}
                        disabled={!canShowBestMatches}
                        className="accent-green-700"
                        type="checkbox"
                        name="bestMatches"
                    />
                    <span className="text-sm font-semibold ml-2">Show my best matches first</span>
                </label>
                {!canShowBestMatches && (
                    <span className="text-xs text-stone-500">Save your profile to enable matching.</span>
                )}
                <label className="flex items-center border border-stone-200 rounded-full px-3 py-2 has-checked:bg-green-50 has-checked:border-green-700">
                    <input onChange={onHideFullChange} checked={hideFull} className="accent-green-700" type="checkbox" name="hideFull" value="true" />
                    <span className="text-sm font-semibold ml-2">Hide full activities</span>
                </label>
                <button className="ml-auto text-sm font-medium px-3 py-1 rounded-md bg-green-50 text-green-800" type="reset">Clear filters</button>
            </div>
       </form>
    )
}

export default Search