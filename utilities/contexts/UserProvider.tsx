import {createContext, PropsWithChildren, useContext, useEffect, useState} from "react";
import {jwtDecode} from "jwt-decode";
import Script from "next/script";
import { onSsoNewsletterSignup } from "../../components/newsletter/newsletter-utils";

const UserContext = createContext<any>(null)

interface UserProviderProps extends PropsWithChildren<{}> {
    slug?: string;
    /** false: a One Tap sign-in is only stored as the SSO user, with no newsletter (Beehiiv) sign-up. */
    newsletterSignup?: boolean;
    /** Called after a One Tap sign-in completes (e.g. a page's own GA event). */
    onSignedIn?: () => void;
}

export function UserProvider({children, slug, newsletterSignup = true, onSignedIn}: UserProviderProps) {
    const [user, setUser] = useState(null)
    const [showLoginState, setShowLoginState] = useState(false)

    function showLogin() {
        setShowLoginState(true);
    }

    //added for article page
    function hideLogin() {
        setShowLoginState(false)
    }

    function canShow() {
        if(user!==null)
            return false
        try {
            const t = parseInt(localStorage.getItem("glogin:cooldown") || "1")
            return Date.now() > t 
        } catch (e) {
            return true
        }
    }

    useEffect(() => {
        const userFromLS = localStorage.getItem('userInfo');
        if (!userFromLS) return
        const userObj = JSON.parse(userFromLS)
        const isExpired = (userObj.exp + 2592000) < (Date.now() / 1000)
        if (isExpired) {
            localStorage.removeItem('userInfo')
        } else {
            setUser(userObj)
        }
    }, []);

    return <UserContext.Provider value={{user, setUser, showLoginState, hideLogin, showLogin, canShow, slug}}>
        {children}
        <UserProviderUI slug={slug} newsletterSignup={newsletterSignup} onSignedIn={onSignedIn}/>
    </UserContext.Provider>
}

export function useUserContext() {
    return useContext(UserContext)
}

function UserProviderUI({slug, newsletterSignup, onSignedIn}: {slug?: string, newsletterSignup?: boolean, onSignedIn?: () => void}) {
    const userContext = useUserContext();


    async function onOneTapSignedIn(response: {
        credential: string
    }) {
        const decodedToken = jwtDecode(response.credential)
        const decodedData: any = {...decodedToken}
        decodedData['authProvider'] = 'google'
        // @ts-ignore
        decodedData['ppid'] = getCookie('ppid')
        decodedData['pageUrl'] = window?.location?.href;

        await fetch('https://cc8sgcxnz4.execute-api.us-east-1.amazonaws.com/prod', {
            method: 'POST',
            body: JSON.stringify(decodedData)
        })

        localStorage.setItem('userInfo', JSON.stringify(decodedData))
        userContext.setUser(decodedData)
        // @ts-ignore
        gtag('event', 'user-logged-in', {'event_category': 'one-tap-login'})
        onSignedIn?.()

        if (newsletterSignup && decodedData.email && slug) {
            await onSsoNewsletterSignup(decodedData.email, decodedData.name || '', slug)
        }
    }

    function callback(notification: any) {
        if (notification.isSkippedMoment()) {
            const skippedReason = notification.getSkippedReason()
            if (["user_cancel"].includes(skippedReason))
                localStorage.setItem("glogin:cooldown", "" + (Date.now() + (5 * 60 * 60 * 1000)))
            // @ts-ignore
            gtag('event', 'login-skipped', {'event_category': 'one-tap-login', 'event_value': skippedReason})
        } else if (notification.isNotDisplayed()) {
            const notDisplayedReason = notification.getNotDisplayedReason()
            if (["suppressed_by_user"].includes(notDisplayedReason))
                localStorage.setItem("glogin:cooldown", "" + (Date.now() + (5 * 60 * 60 * 1000)))
            // @ts-ignore
            gtag('event', 'prompt-not-displayed', {'event_category': 'one-tap-login', 'event_value': notDisplayedReason})
        } else if (notification.isDismissedMoment()) {
            const dismissedReason = notification.getDismissedReason()
            if (["cancel_called"].includes(dismissedReason))
                localStorage.setItem("glogin:cooldown", "" + (Date.now() + (5 * 60 * 60 * 1000)))
            // @ts-ignore
            gtag('event', 'login-dismissed', {'event_category': 'one-tap-login', 'event_value': dismissedReason})
        } else {
            console.log("notification", JSON.stringify(notification))
            // @ts-ignore
            gtag('event', 'prompt-triggered', {'event_category': 'one-tap-login'})
            // @ts-ignore
            gtag('event', 'glogin:', {'momentType': notification.getMomentType()})
        }
    }



    function initializeGSI() {
        document.cookie = `g_state=;path=/;expires=Thu, 01 Jan 1970 00:00:01 GMT`;

        // @ts-ignore
        google.accounts.id.initialize({
            client_id: `${process.env.NEXT_PUBLIC_APP_AUTH_CLIENT_ID}`,
            use_fedcm_for_prompt: true,
            itp_support: true,
            prompt_parent_id: "g_login_container",
            login_hint: false,
            auto_select: true,
            cancel_on_tap_outside: true,
            callback: onOneTapSignedIn,
        });

        if (userContext.showLoginState && userContext.canShow()) {
            localStorage.removeItem("glogin:cooldown")
            // @ts-ignore
            gtag('event', 'prompt-triggered', {'event_category': 'one-tap-login'})
            // @ts-ignore
            google.accounts.id.prompt(callback);
        }
    }

    useEffect(() => {
        // @ts-ignore
        if (window.google && userContext.showLoginState && userContext.canShow()) {
            localStorage.removeItem("glogin:cooldown")
            // @ts-ignore
            google?.accounts?.id?.prompt(callback);
        }
    }, [userContext.showLoginState])

    return <>
      <div id="g_login_container"
       style={{ position: 'absolute', top: '10px', right: '30px', zIndex: 1001 }}/>
        <Script strategy={"afterInteractive"}  src="https://accounts.google.com/gsi/client" onLoad={() => initializeGSI()}/>
    </>
}