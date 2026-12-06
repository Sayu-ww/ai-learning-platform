import type { ReactNode } from 'react';
import type { LinksFunction, MetaFunction } from 'react-router';
import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';
import stylesheetUrl from '../index.css?url';
import { AppProviders } from './providers/app-providers.provider';

// eslint-disable-next-line react-refresh/only-export-components -- React Router requires route metadata exports here.
export const links: LinksFunction = () => [
  { rel: 'stylesheet', href: stylesheetUrl },
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
  { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
  { rel: 'shortcut icon', href: '/favicon.ico' },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
  { rel: 'manifest', href: '/site.webmanifest' },
];

// eslint-disable-next-line react-refresh/only-export-components -- React Router requires route metadata exports here.
export const meta: MetaFunction = () => [
  { title: 'LearnTogether — Study, in sync' },
  {
    name: 'description',
    content: 'Learn at your own pace or join a study room and make progress together.',
  },
  { name: 'theme-color', content: '#f5f6fa' },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export function HydrateFallback() {
  return <div className="bg-background min-h-screen" />;
}

export default function Root() {
  return (
    <AppProviders>
      <Outlet />
    </AppProviders>
  );
}
