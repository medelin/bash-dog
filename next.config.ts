import type { NextConfig } from "next"
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request-config.ts')

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // AI discovery headers on all pages
        source: "/:path*",
        headers: [
          {
            key: "Link",
            value: '<https://bash.dog/llms.txt>; rel="llms-txt", <https://bash.dog/.well-known/ai-plugin.json>; rel="ai-plugin"',
          },
          {
            key: "X-AI-Friendly",
            value: "true",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Content-Type",
            value: "text/css; charset=utf-8",
          },
        ],
      },
      {
        source: "/_next/static/:path*.css",
        headers: [
          {
            key: "Content-Type",
            value: "text/css; charset=utf-8",
          },
        ],
      },
      {
        source: "/_next/static/:path*.js",
        headers: [
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
        ],
      },
      {
        source: "/_next/static/:path*.woff",
        headers: [
          {
            key: "Content-Type",
            value: "font/woff",
          },
        ],
      },
      {
        source: "/_next/static/:path*.woff2",
        headers: [
          {
            key: "Content-Type",
            value: "font/woff2",
          },
        ],
      },
    ]
  },
}

export default withNextIntl(nextConfig)
