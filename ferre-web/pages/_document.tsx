import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="es">
      <Head>
        <link rel="icon" type="image/png" href="/assets/images/laferre.png" />
        <meta name="theme-color" content="#050504" />
        <meta name="application-name" content="La Ferre" />
        <meta name="apple-mobile-web-app-title" content="La Ferre" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
