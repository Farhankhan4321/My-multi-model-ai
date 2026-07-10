import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        {/* Adsterra Social Bar / Native ad script - loads on every page */}
        <script
          src="https://pl30124492.effectivecpmnetwork.com/60/8c/34/608c34aee5926834ff95dbda2080fbe5.js"
          async
        ></script>
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
