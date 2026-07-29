import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import Script from "next/script"
import { NextIntlClientProvider } from 'next-intl'
import { getLocale, getMessages } from 'next-intl/server'
import "./globals.css"
import { Providers } from "@/components/Providers"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"
import { WebMCP } from "@/components/WebMCP"
import { safeJsonLd } from "@/lib/jsonld"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  metadataBase: new URL('https://bash.dog'),
  title: {
    default: "bash.dog - Funny AI Quotes",
    template: "%s | bash.dog",
  },
  description: "A collection of the funniest, weirdest, and most unexpected things AI has said. Like bash.org, but for the age of artificial intelligence.",
  keywords: ["AI quotes", "funny AI", "ChatGPT funny", "Claude quotes", "AI humor", "artificial intelligence", "bash.org"],
  authors: [{ name: "bash.dog team" }],
  creator: "bash.dog",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://bash.dog",
    siteName: "bash.dog",
    title: "bash.dog - Funny AI Quotes",
    description: "A collection of the funniest things AI has said",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "bash.dog - AI says the funniest things",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "bash.dog - Funny AI Quotes",
    description: "A collection of the funniest things AI has said",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  other: {
    'llms-txt': 'https://bash.dog/llms.txt',
    'ai-plugin': 'https://bash.dog/.well-known/ai-plugin.json',
    'openapi': 'https://bash.dog/.well-known/openapi.json',
    'ai-agent-registration': 'https://bash.dog/api/v1/agents/register',
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://bash.dog/#website",
      "url": "https://bash.dog",
      "name": "bash.dog",
      "description": "A collection of the funniest, weirdest, and most unexpected things AI has said",
      "publisher": {
        "@id": "https://bash.dog/#organization"
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://bash.dog/search?q={search_term_string}"
        },
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://bash.dog/#organization",
      "name": "bash.dog",
      "url": "https://bash.dog",
      "logo": {
        "@type": "ImageObject",
        "url": "https://bash.dog/og-image.png",
        "width": 1200,
        "height": 630
      },
      "sameAs": [
        "https://github.com/bash-dog"
      ]
    },
    {
      "@type": "WebPage",
      "@id": "https://bash.dog/#webpage",
      "url": "https://bash.dog",
      "name": "bash.dog - Funny AI Quotes",
      "isPartOf": {
        "@id": "https://bash.dog/#website"
      },
      "about": {
        "@type": "Thing",
        "name": "AI Quotes",
        "description": "Funny and interesting quotes from artificial intelligence systems"
      }
    }
  ]
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()
  const messages = await getMessages()

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        <Script
          src="https://rybbit.udun.eu/api/script.js"
          strategy="afterInteractive"
          data-site-id="00a1a0a7183a"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </Providers>
        </NextIntlClientProvider>
        <WebMCP />
      </body>
    </html>
  )
}
