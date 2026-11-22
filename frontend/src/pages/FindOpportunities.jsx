import Search from "../components/Search"
import OpportunityCard from "../components/OpportunityCard"


const FindOpportunities = () => {
    return <div className="max-w-6xl mx-auto px-4 pb-14">
        <div className="py-14">
            <h1 className="text-4xl font-nunito font-bold mb-2">Find opportunities</h1>
            <p className="text-base font-nunito text-stone-500">Search and filter to find something that suits you</p>
        </div>
        <Search />
        <p className="text-xs text-stone-500 mt-6">Number of opportunities found · best matches first</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-3">
            <OpportunityCard />
        </div>
    </div>
}

export default FindOpportunities