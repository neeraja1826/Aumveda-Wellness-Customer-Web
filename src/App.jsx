import {
    useEffect,
    useState,
} from "react";

import AppRouter
    from "./routes/AppRouter";

import {
    AuthProvider,
    useAuth,
} from "./context/AuthContext";

import {
    CartProvider
} from "./context/CartContext";

import {
    WishlistProvider
} from "./context/WishlistContext";

import splashAnimation
    from "../assets/AUMVEDA_WELLNESS_logo_animation_ba10e6cb_1080p.mp4";

import "./styles/aumveda-theme.css";
import "./styles/startup-splash.css";

const MINIMUM_SPLASH_DURATION_MS = 1200;

function AppContent() {
    const {
        loading,
    } = useAuth();

    const [
        minimumSplashDurationElapsed,
        setMinimumSplashDurationElapsed,
    ] = useState(false);
    const [
        splashAnimationComplete,
        setSplashAnimationComplete,
    ] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(
            () => setMinimumSplashDurationElapsed(true),
            MINIMUM_SPLASH_DURATION_MS
        );

        return () => window.clearTimeout(timer);
    }, []);

    if (
        loading ||
        !minimumSplashDurationElapsed ||
        !splashAnimationComplete
    ) {
        return (
            <main
                className="customer-startup-splash"
                role="status"
                aria-label="Loading Aumveda"
            >
                <video
                    src={splashAnimation}
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onEnded={() => setSplashAnimationComplete(true)}
                    onError={() => setSplashAnimationComplete(true)}
                    aria-label="Aumveda Wellness"
                />
            </main>
        );
    }

    return <AppRouter />;
}

function App() {

    return (

        <AuthProvider>

            <CartProvider>

                <WishlistProvider>

                    <AppContent />

                </WishlistProvider>

            </CartProvider>

        </AuthProvider>

    );

}


export default App;