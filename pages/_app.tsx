import type { AppProps } from "next/app";
import { useEffect, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { MantineProvider, createTheme } from "@mantine/core";
import "@mantine/core/styles.css";
import "../src/App.css";
import "../src/StorePages.css";
import "../src/components/Admin/AdminLogin.css";
import "../src/components/Admin/AdminPanel.css";
import AppLoader from "../src/components/AppLoader";
import "../src/components/AppLoader.css";
import "../src/components/storefront.css";
import "../src/index.css";

const theme = createTheme({
  primaryColor: "brand",
  colors: {
    brand: [
      "#eff6ff",
      "#dceaff",
      "#c2d9ff",
      "#9dc2ff",
      "#74a3f4",
      "#4d83e6",
      "#2d68d1",
      "#1d53b6",
      "#174596",
      "#123878",
    ],
    accent: [
      "#fff1f2",
      "#ffe4e6",
      "#fecdd3",
      "#fda4af",
      "#fb7185",
      "#f43f5e",
      "#e11d48",
      "#be123c",
      "#9f1239",
      "#881337",
    ],
  },
  defaultRadius: "xs",
});

export default function NextApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let dismissTimer: number | undefined;
    const initialTimer = window.setTimeout(() => setIsLoading(false), 850);

    const handleRouteStart = () => {
      window.clearTimeout(initialTimer);
      if (dismissTimer !== undefined) window.clearTimeout(dismissTimer);
      setIsLoading(true);
    };
    const handleRouteEnd = () => {
      if (dismissTimer !== undefined) window.clearTimeout(dismissTimer);
      dismissTimer = window.setTimeout(() => setIsLoading(false), 350);
    };

    router.events.on("routeChangeStart", handleRouteStart);
    router.events.on("routeChangeComplete", handleRouteEnd);
    router.events.on("routeChangeError", handleRouteEnd);

    return () => {
      window.clearTimeout(initialTimer);
      if (dismissTimer !== undefined) window.clearTimeout(dismissTimer);
      router.events.off("routeChangeStart", handleRouteStart);
      router.events.off("routeChangeComplete", handleRouteEnd);
      router.events.off("routeChangeError", handleRouteEnd);
    };
  }, [router.events]);

  return (
    <MantineProvider theme={theme}>
      <Head>
        <title>Gaurav Sales | Inverters &amp; Solar Power</title>
        <meta
          name="description"
          content="Shop reliable solar and hybrid inverters with Gaurav Sales. Find a smarter way to power your home."
        />
        <meta name="theme-color" content="#123f83" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
      </Head>
      <Component {...pageProps} />
      {isLoading && <AppLoader label="Loading Gaurav Sales" variant="screen" />}
    </MantineProvider>
  );
}
