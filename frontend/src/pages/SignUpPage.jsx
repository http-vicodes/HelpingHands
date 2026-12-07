import { useState } from 'react'
import { SignUp } from '@clerk/react'
import { GraduationCap, Building } from 'lucide-react'

export const SIGNUP_ACCOUNT_TYPE_KEY = 'helpinghands-signup-account-type'

const accountTypes = [
    {
        id: 'student',
        title: 'Student',
        description: 'Find and join volunteering activities.',
        icon: GraduationCap,
    },
    {
        id: 'charity',
        title: 'Charity',
        description: 'Coordinate volunteering opportunities for your organisation.',
        icon: Building,
    },
]

function SignUpPage() {
    const [accountType, setAccountType] = useState(() => {
        const savedAccountType = window.sessionStorage.getItem(SIGNUP_ACCOUNT_TYPE_KEY)
        return accountTypes.some((type) => type.id === savedAccountType) ? savedAccountType : ''
    })
    const selectedAccountType = accountTypes.find((type) => type.id === accountType)

    function selectAccountType(type) {
        window.sessionStorage.setItem(SIGNUP_ACCOUNT_TYPE_KEY, type)
        setAccountType(type)
    }

    function changeAccountType() {
        window.sessionStorage.removeItem(SIGNUP_ACCOUNT_TYPE_KEY)
        setAccountType('')
    }

    return (
        <section className="mx-auto max-w-3xl px-4 py-10">
            <h1 className="mb-2 text-center text-2xl font-bold">
                {selectedAccountType ? `Create your ${selectedAccountType.title} account` : 'Create your account'}
            </h1>
            {selectedAccountType ? (
                <>
                    <div className="mb-6 flex items-center justify-center gap-3">
                        <p className="text-stone-600">Account type: {selectedAccountType.title}</p>
                        <button
                            type="button"
                            className="text-sm text-green-700 underline"
                            onClick={changeAccountType}
                        >
                            Change
                        </button>
                    </div>
                    <div className="flex justify-center">
                        <SignUp
                            routing="path"
                            path="/signup"
                            signInUrl="/sign-in"
                            unsafeMetadata={{ accountType }}
                            forceRedirectUrl="/auth-redirect"
                            signInForceRedirectUrl="/auth-redirect"
                        />
                    </div>
                </>
            ) : (
                <>
                    <p className="mb-6 text-center text-stone-600">Choose the account type that best describes you.</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {accountTypes.map((type) => {
                            const Icon = type.icon

                            return (
                                <button
                                    key={type.id}
                                    type="button"
                                    className="group rounded-lg border border-stone-300 bg-white p-5 text-left transition hover:border-green-700"
                                    onClick={() => selectAccountType(type.id)}
                                >
                                    <span className="block font-semibold transition-colors group-hover:text-green-700">{type.title}</span>
                                    <Icon size={32} className="my-3 text-stone-500 transition-colors group-hover:text-green-700" />
                                    <span className="block text-sm text-stone-600 transition-colors group-hover:text-green-700">{type.description}</span>
                                </button>
                            )
                        })}
                    </div>
                </>
            )}
        </section>
    )
}

export default SignUpPage
