import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  const playerScrit = process.env?.playerScript;
  return (
    <Html lang="en" className="notranslate" translate="no">
      <Head>
        <meta name="google" content="notranslate" />

        <link rel="icon" href="/favicon.ico" type="image/x-icon" ></link>
        <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon"></link>
        {!!playerScrit && (
          <>
            <script
              async
              src={`${playerScrit?.playerSrc}`}
              onLoad={() => {
                jwplayer.key = `${playerScrit?.playerKey}`;
              }}
            />
          </>
        )}
      </Head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${process.env.GTMId}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
