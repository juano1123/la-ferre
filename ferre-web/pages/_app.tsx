import Header from "@/components/Header/Header";
import store from "@/store/store";

import "@/styles/globals.css";

import { ThemeProvider } from "next-themes";
import { AppProps } from "next/app";
import { Inter } from "next/font/google";
import { Provider } from "react-redux";

const inter = Inter({ subsets: ["latin"] });

function App({ Component, pageProps }: AppProps) {
  return (
    <div className={inter.className}>
      <Provider store={store}>
        <ThemeProvider attribute="class">
          <section className="sticky left-0 top-0">
            <Header></Header>
          </section>
          <Component {...pageProps} />
        </ThemeProvider>
      </Provider>
    </div>
  );
}

export default App;
