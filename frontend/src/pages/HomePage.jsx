import { Link } from 'react-router'
import OpportunityCard from '../components/OpportunityCard'
import useApi from '../../hooks/useApi.js'
import { useUser } from '@clerk/react'

const HomePage = () => {
    const { isLoaded, isSignedIn } = useUser()
    const { data, error, loading, reload } = useApi('/opportunities.php?featured=true', {
        authenticated: isLoaded && isSignedIn,
    })
    const featuredOpportunities = Array.isArray(data) ? data : []
    const motivationList = [
        {
            title: 'Gain experience',
            description: 'Build real skills like teamwork and communication that look great on your CV.',
        },
        {
            title: 'Meet people',
            description: 'Get to know a new city and make friends outside of your course.',
        },
        {
            title: 'Track your impact',
            description: 'Every confirmed hour is saved in your dashboard, so you can see how much you have given.',
        },
    ]

    return (
        <div className="font-nunito">
            <section className="bg-green-800 text-white p-15">
                <div className="mx-auto grid max-w-6xl items-center gap-6 px-6 py-10 md:grid-cols-2 md:gap-x-[5rem]">
                    <div>
                        <h1 className="text-3xl font-bold md:text-4xl">
                            Find volunteering that fits your life
                        </h1>
                        <p className="mt-4 text-sm">
                            HelpingHands connects students with local charities and community groups. Tell us what you
                            care about and when you are free, and we will suggest activities that suit you.
                        </p>
                        <div className="mt-6 flex gap-3">
                            <Link to="/opportunities" className="rounded-md bg-orange-400 px-4 py-2 text-sm font-semibold text-white">
                                Browse opportunities
                            </Link>
                            <Link to="/signup" className="rounded-md border border-white px-4 py-2 text-sm font-semibold text-white">
                                Sign up as a student
                            </Link>
                        </div>
                    </div>

                    <div className="rounded-xl bg-green-900 p-6">
                        <h2 className="mb-4 text-sm font-semibold">How it works</h2>
                        <ol className="flex flex-col gap-3">
                            <li className="flex items-center gap-3 text-sm">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                    1
                                </span>
                                Sign up and pick your interests
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                    2
                                </span>
                                Get suggested activities
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                    3
                                </span>
                                Apply in one click
                            </li>
                            <li className="flex items-center gap-3 text-sm">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-700">
                                    4
                                </span>
                                Attend and get your hours confirmed
                            </li>
                        </ol>
                    </div>
                </div>
            </section>
            <section className="mx-auto max-w-6xl px-6 py-10">
                <h2 className="mb-4 text-center text-2xl font-bold">Featured opportunities</h2>
                <p className="mb-6 text-center text-sm text-stone-500">
                    A few activities happening soon.
                </p>
                {loading && <p className="text-center text-sm text-stone-500">Loading featured opportunities...</p>}
                {error && (
                    <div className="text-center text-sm text-red-700" role="alert">
                        <p>{error.message}</p>
                        <button className="mt-2 underline" onClick={reload} type="button">Try again</button>
                    </div>
                )}
                {!loading && !error && featuredOpportunities.length === 0 && (
                    <p className="text-center text-sm text-stone-500">No upcoming opportunities found.</p>
                )}
                {!loading && !error && featuredOpportunities.length > 0 && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {featuredOpportunities.map((opportunity) => (
                            <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                        ))}
                    </div>
                )}
                <Link to="/opportunities" className="mt-6 block text-center text-sm font-semibold text-green-800 bg-green-100 rounded-md px-5 py-3 w-fit mx-auto shadow-sm">
                    See all opportunities
                </Link>
            </section>
            <section className="px-6 py-10">
                <div className="mx-auto max-w-6xl">
                    <h2 className="mb-6 text-center text-2xl font-bold">Why volunteer as a student?</h2>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        {motivationList.map((motivation, index) => (
                            <article key={motivation.title} className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
                                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-700">
                                    {index + 1}
                                </span>
                                <h3 className="mb-2 text-base font-semibold">{motivation.title}</h3>
                                <p className="text-sm leading-6 text-stone-500">{motivation.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
            <section className="px-6 py-10">
                <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-xl bg-red-100 p-6 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="mb-2 text-xl font-bold">Are you a charity or community group?</h2>
                        <p className="text-sm text-stone-600">
                            Post your opportunities, manage applicants and confirm volunteer hours in one place.
                        </p>
                    </div>
                    <Link to="/signup" className="shrink-0 rounded-md bg-green-700 px-4 py-2 text-sm font-semibold text-white">
                        Register your organisation
                    </Link>
                </div>
            </section>
        </div>
    )
}

export default HomePage
