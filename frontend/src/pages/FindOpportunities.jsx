import Search from "../components/Search"
import OpportunityCard from "../components/OpportunityCard"
const FindOpportunities = () => {
    return <div>
        <div className="p-14 ml-64">
            <h1 className="text-4xl font-nunito font-bold mb-2">Find opportunities</h1>
            <p className="text-base font-nunito text-stone-500">Search and filter to find something that suits you</p>
        </div>
        <div className="flex justify-center">
                <Search/>
        </div>
        <OpportunityCard />
    </div>
}

export default FindOpportunities