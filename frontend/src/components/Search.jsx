const Search = () => {
    return (
       <form className="flex flex-col bg-white p-8 border border-stone-200 rounded-xl w-full">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="search">Search</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="search" name="search" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="category">Category</label>
                    <select className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm bg-white" id="category" name="category">
                        <option value="">All categories</option>
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="location">Location</label>
                    <select className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm bg-white" id="location" name="location">
                        <option value="">All locations</option>
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold mb-1" htmlFor="date">From date</label>
                    <input className="w-full border border-stone-200 rounded-md px-3 py-2 text-sm" id="date" name="date" type="date"/>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 mt-4">
                <label className="flex items-center border border-stone-200 rounded-full px-3 py-2 has-checked:bg-green-50 has-checked:border-green-700">
                    <input className="accent-green-700" type="checkbox" name="bestMatches" value="true" />
                    <span className="text-sm font-semibold ml-2">Show my best matches first</span>
                </label>
                <label className="flex items-center border border-stone-200 rounded-full px-3 py-2 has-checked:bg-green-50 has-checked:border-green-700">
                    <input className="accent-green-700" type="checkbox" name="hideFull" value="true" />
                    <span className="text-sm font-semibold ml-2">Hide full activities</span>
                </label>
                <button className="ml-auto text-sm font-medium px-3 py-1 rounded-md bg-green-50 text-green-800" type="reset">Clear filters</button>
            </div>
       </form>
    )
}

export default Search