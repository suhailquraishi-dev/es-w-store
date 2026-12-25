import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="https://image-cdn.essentiallysports.com/favicon-es.ico" type="image/x-icon" sizes="48x48" />
        <link rel="shortcut icon" href="https://image-cdn.essentiallysports.com/favicon-es.ico" type="image/x-icon" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
