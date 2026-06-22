import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy - bash.dog',
  description: 'Privacy policy and data deletion instructions for bash.dog',
  robots: 'index, follow',
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8 text-[var(--foreground)]">Privacy Policy</h1>
      
      <div className="prose prose-invert max-w-none space-y-6 text-[var(--foreground-muted)]">
        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Data We Collect</h2>
          <p>When you use bash.dog, we may collect:</p>
          <ul className="list-disc list-inside space-y-2 mt-2">
            <li><strong>Account Information:</strong> Email address, username (if you register)</li>
            <li><strong>OAuth Data:</strong> Profile information from third-party providers (GitHub, Google, Apple, Facebook, X, Slack)</li>
            <li><strong>Content:</strong> Quotes you submit to the platform</li>
            <li><strong>Usage Data:</strong> IP address, browser type, pages visited (for analytics and rate limiting)</li>
            <li><strong>Votes:</strong> Your voting history (associated with your IP address or account)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">How We Use Your Data</h2>
          <ul className="list-disc list-inside space-y-2">
            <li>To provide and maintain our service</li>
            <li>To display quotes and manage voting</li>
            <li>To authenticate users via OAuth providers</li>
            <li>To prevent spam and abuse</li>
            <li>To improve the platform</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Third-Party Services</h2>
          <p>We use the following third-party services:</p>
          <ul className="list-disc list-inside space-y-2 mt-2">
            <li><strong>Supabase:</strong> Database, authentication, and real-time features</li>
            <li><strong>OAuth Providers:</strong> GitHub, Google, Apple, Facebook, X (Twitter), Slack</li>
          </ul>
        </section>

        <section className="border-t border-[var(--border)] pt-6">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4" id="deletion">
            Data Deletion Instructions
          </h2>
          <p className="text-[var(--warning)] font-medium mb-4">
            For Facebook App Review: This page provides instructions for users to request deletion of their data.
          </p>
          
          <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg p-6 mb-6">
            <h3 className="font-semibold text-[var(--foreground)] mb-3">How to Request Data Deletion</h3>
            <p className="mb-4">To delete your data from bash.dog, you can:</p>
            <ol className="list-decimal list-inside space-y-3">
              <li>
                <strong>Email us:</strong> Send a deletion request to{' '}
                <a href="mailto:dog@bash.dog" className="text-[var(--primary)] hover:underline">
                  dog@bash.dog
                </a>{' '}
                with the subject line &quot;Data Deletion Request&quot;
              </li>
              <li>
                <strong>Include:</strong> Your registered email address or the OAuth provider you used (GitHub, Google, Facebook, etc.)
              </li>
              <li>
                <strong>Processing time:</strong> We will process your request within 30 days
              </li>
            </ol>
          </div>

          <h3 className="font-semibold text-[var(--foreground)] mb-3">What Gets Deleted</h3>
          <ul className="list-disc list-inside space-y-2">
            <li>Your account information (email, username)</li>
            <li>OAuth profile data stored in our database</li>
            <li>Your voting history</li>
            <li>Session tokens and authentication data</li>
          </ul>
          
          <p className="mt-4 text-sm">
            <strong>Note:</strong> Quotes you submitted will remain on the platform but will be anonymized 
            (no longer associated with your account). This preserves the community content while respecting your privacy.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Cookies</h2>
          <p>
            We use essential cookies for authentication and session management. 
            We do not use tracking cookies or third-party analytics that track you across sites.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Your Rights</h2>
          <p>Depending on your location, you may have the right to:</p>
          <ul className="list-disc list-inside space-y-2 mt-2">
            <li>Access your personal data</li>
            <li>Correct inaccurate data</li>
            <li>Delete your data</li>
            <li>Export your data</li>
            <li>Withdraw consent at any time</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4">Contact</h2>
          <p>
            For privacy-related questions or data deletion requests, contact us at:{' '}
            <a href="mailto:dog@bash.dog" className="text-[var(--primary)] hover:underline">
              dog@bash.dog
            </a>
          </p>
        </section>

        <section className="border-t border-[var(--border)] pt-6 text-sm">
          <p className="text-[var(--foreground-subtle)]">
            Last updated: March 9, 2026
          </p>
          <div className="flex gap-4 mt-4">
            <Link href="/terms" className="text-[var(--foreground-muted)] hover:text-[var(--primary)]">
              Terms of Service
            </Link>
            <Link href="/" className="text-[var(--foreground-muted)] hover:text-[var(--primary)]">
              Home
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
