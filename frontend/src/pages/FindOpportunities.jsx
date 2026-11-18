import Search from "../components/Search"
import OpportunityCard from "../components/OpportunityCard"
const FindOpportunities = () => {
    return <div>
        <h1 className="text-3xl font-nunito">Find opportunities</h1>
        <p className="text-sm font-nunito text-stone-300">Search and filter to find something that suits you</p>
        <div className="flex justify-center">
                <Search/>
        </div>
        <OpportunityCard />
    </div>
}

export default FindOpportunities