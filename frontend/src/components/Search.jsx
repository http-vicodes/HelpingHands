
const Search = () => {
    return (
       <form className="flex flex-col bg-white p-8 border-2 border-stone-200 rounded-xl w-3/5">
            <div className="flex justify-inbetween">
                <div className="flex flex-col">
                    <label className="text-sm font-medium mb-3" htmlFor="search">Search</label>
                    <input className="border-2 border-stone-200 rounded-md w-48 h-8 mr-2" id="search" name="search" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium mb-3" htmlFor="category">Category</label>
                    <input className="border-2 border-stone-200 rounded-md w-48 h-8 mr-2" id="category" name="category" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium mb-3" htmlFor="location">Location</label>
                    <input className="border-2 border-stone-200 rounded-md w-48 h-8 mr-2" id="location" name="location" type="text"/>
                </div>
                <div className="flex flex-col">
                    <label className="text-sm font-medium mb-3" htmlFor="date">Date</label>
                    <input className="border-2 border-stone-200 rounded-md w-48 h-8 mr-2" id="date" name="date" type="date"/>
                </div>
            </div>
            
            <div className="flex mt-3">
                <div className="flex border rounded-full p-2 m-4">
                    <label className="text-sm font-semibold mr-4">Show my best matches first</label>
                    <input type="checkbox" />
                </div>
                <div className="flex border rounded-full p-2 m-4">
                    <label className="text-sm font-semibold mr-4">Hide full activities</label>
                    <input type="checkbox" />
                </div>
                <button className="ml-38">Clear filters</button>
            </div>
       </form> 
    )
}

export default Search