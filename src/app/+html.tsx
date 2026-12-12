import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#057A55" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
        <style>{`
          body[data-lang="km"] * {
            font-family: 'Noto Sans Khmer', -apple-system, BlinkMacSystemFont, sans-serif !important;
            -webkit-font-smoothing: antialiased;
          }
          body[data-lang="km"] [dir="auto"],
          body[data-lang="km"] div,
          body[data-lang="km"] span,
          body[data-lang="km"] p {
            font-weight: 600;
          }
        `}</style>
        <ScrollViewStyleReset />
      </head>
      <body style={{ backgroundColor: '#F3F7F5', margin: 0 }}>{children}</body>
    </html>
  );
}
