import { SessionProvider } from "next-auth/react";
import Head from 'next/head'
import Layout from '@/components/layout'
import '@/styles/globals.css'
import '@/styles/instantsearch.css'

export const metadata = {
  title: 'IPSSS',
  description: 'Novaspect\'s PoC solution sharing website.',
}

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  return (<>
    <Head>
      <title>Strategic Growth Partners</title>
    </Head>
    <SessionProvider session={session}>
      <main className="p-12">
        <Layout />
        <Component {...pageProps} />
      </main>
    </SessionProvider>
  </>);
}