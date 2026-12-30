import type { ReactNode } from 'react';
import Script from 'next/script';
import 'web-themes/css';
import 'web-themes/css/base';
// Optional Tailwind v4 or shadcn/ui bridges:
// import 'web-themes/adapters/tailwind.css';
// import 'web-themes/adapters/shadcn.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-theme="default" data-mode="system" data-style="modern">
      <head>
        {/* Serve dist/web-themes-init.js from /public/vendor/web-themes-init.js for strict CSP */}
        <Script
          src="/vendor/web-themes-init.js"
          strategy="beforeInteractive"
          data-namespace="my-next-app"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
