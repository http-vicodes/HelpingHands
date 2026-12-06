import { SignIn } from '@clerk/react'

function SignInPage() {
    return (
        <div className="flex justify-center px-4 py-10">
            <SignIn
                routing="path"
                path="/sign-in"
                signUpUrl="/signup"
                forceRedirectUrl="/auth-redirect"
                signUpForceRedirectUrl="/auth-redirect"
            />
        </div>
    )
}

export default SignInPage
