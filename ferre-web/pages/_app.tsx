import store from "@/store/store";
import "@/styles/globals.css";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { SessionProvider } from "@/context/SessionContext";
import { AppProps } from "next/app";
import { Inter } from "next/font/google";
import { useRouter } from "next/router";
import { Provider } from "react-redux";
import AppShell from "@/components/layout/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const BARE_ROUTES = ["/login", "/404"];

function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const isBareRoute = BARE_ROUTES.includes(router.pathname);

  return (
    <div className={`${inter.variable} font-sans`}>
      <Provider store={store}>
        <SessionProvider>
          <CurrencyProvider>
            {isBareRoute ? (
              <Component {...pageProps} />
            ) : (
              <AppShell>
                <Component {...pageProps} />
              </AppShell>
            )}
          </CurrencyProvider>
        </SessionProvider>
      </Provider>
    </div>
  );
}

export default App;
