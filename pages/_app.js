import Layout from "@/components/layout/layout.component";
import "@/styles/globals.scss";
import { Provider } from "@/store/store";
import { QueryClient, QueryClientProvider } from "react-query";
import PositionedNotificationbar from "@/services/notification.service";
// import NextNProgress from "nextjs-progressbar";
import dynamic from "next/dynamic";

import Script from "next/script";
import Head from "next/head";
import { appConfig } from "@/config/app.config";
import AnalyticsScriptsLoader from "@/components/analyticsScripts/analyticsScriptsLoader";
import { getItem } from "@/services/local-storage.service";

const NextNProgress = dynamic(
  () => import("nextjs-progressbar"),
  { ssr: false } // Disable server-side rendering
);

if (typeof window !== "undefined") {
  // Unregister old service workers
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister();
      });
    });
  }
}
export default function App({ Component, pageProps }) {
  const queryClient = new QueryClient();
  let isUtuser = typeof window !== "undefined" ? getItem("isUtuser") : false;

  return (
    <>
      <NextNProgress
        stopDelayMs={0}
        options={{ showSpinner: false, minimum: 0.9 }}
        color={isUtuser ? appConfig?.UATLoaderColor : appConfig?.loaderColor}
      />
      <Head>

        <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.GTMId}`}></script>

        <script id="gtag-init">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${process.env.GTMId}');
          `}
        </script>

        {/* Google Tag Manager */}
        {/* <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window, document, 'script', 'dataLayer', '${process.env.GTMId}');`,
          }}
        /> */}
        {/* End Google Tag Manager */}

      
        <meta
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"
          name="viewport"
        />

        <meta
          httpEquiv="Cache-Control"
          content="no-cache, no-store, must-revalidate"
        />
        <meta httpEquiv="Pragma" content="no-cache" />
        <meta httpEquiv="Expires" content="0" />
      </Head>
      <Script
        async
        type="text/javascript"
        src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"
      />
      {/* <Script async src="https://d3hprka3kr08q2.cloudfront.net/staticstorage/royalmedia/beta/VideoAnalyticsPluginV2.5.js?v=1.1"/> */}
      {/* <Script src="/videoAnalyticsPlugin.js" /> */}

      <Script
        src="https://cdnjs.cloudflare.com/ajax/libs/mux.js/5.11.3/mux.min.js"
        strategy="beforeInteractive"
      ></Script>
      <Script src="https://mercury.akamaized.net/jioads/websdk/default/stable/jioAds.js" />

      <AnalyticsScriptsLoader />
      <Provider>
        <QueryClientProvider client={queryClient}>
          <Layout>
            <Component {...pageProps} />
          </Layout>
          <PositionedNotificationbar></PositionedNotificationbar>
        </QueryClientProvider>
      </Provider>
    </>
  );
}
