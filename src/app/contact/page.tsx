import { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MessageCircle, FileText, Shield, AlertTriangle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact - bash.dog',
  description: 'Contact information and support for bash.dog',
  robots: 'index, follow',
};

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8 text-[var(--foreground)]">Contact Us</h1>
      
      <div className="prose prose-invert max-w-none space-y-6 text-[var(--foreground-muted)]">
        <section>
          <p className="text-lg">
            Got a question, suggestion, or found a bug? We&apos;d love to hear from you.
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2 mt-8">
          <a
            href="mailto:dog@bash.dog"
            className="flex items-start gap-4 p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)] hover:border-[var(--primary)] transition-colors group"
          >
            <Mail className="w-6 h-6 text-[var(--primary)] mt-0.5" />
            <div>
              <h3 className="font-semibold text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                General Inquiries
              </h3>
              <p className="text-sm mt-1">For questions, feedback, or just to say hi</p>
              <p className="text-[var(--primary)] text-sm mt-2">dog@bash.dog</p>
            </div>
          </a>

          <div className="flex items-start gap-4 p-6 rounded-lg bg-[var(--background-secondary)] border border-[var(--border)]">
            <MessageCircle className="w-6 h-6 text-[var(--secondary)] mt-0.5" />
            <div>
              <h3 className="font-semibold text-[var(--foreground)]">Social & Community</h3>
              <p className="text-sm mt-1">Join the conversation</p>
              <a
                href="https://github.com/bash-dog"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--primary)] text-sm mt-2 hover:underline inline-block"
              >
                github.com/bash-dog
              </a>
            </div>
          </div>
        </div>

        <section className="mt-8 pt-6 border-t border-[var(--border)]">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[var(--warning)]" />
            Report Content
          </h2>
          <p>
            Found inappropriate or harmful content? Email us at{' '}
            <a href="mailto:dog@bash.dog" className="text-[var(--primary)] hover:underline">
              dog@bash.dog
            </a>{' '}
            with:
          </p>
          <ul className="list-disc list-inside space-y-2 mt-2">
            <li>Link to the quote or content</li>
            <li>Reason for the report</li>
            <li>Your contact email (optional)</li>
          </ul>
          <p className="mt-3 text-sm">
            We review all reports within 48 hours.
          </p>
        </section>

        <section className="mt-8 pt-6 border-t border-[var(--border)]">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-[var(--error)]" />
            Data & Privacy Requests
          </h2>
          <p>
            For data deletion requests, GDPR inquiries, or privacy concerns, see our{' '}
            <Link href="/privacy#deletion" className="text-[var(--primary)] hover:underline">
              Data Deletion Instructions
            </Link>{' '}
            or contact us directly at{' '}
            <a href="mailto:dog@bash.dog" className="text-[var(--primary)] hover:underline">
              dog@bash.dog
            </a>.
          </p>
        </section>

        <section className="mt-8 pt-6 border-t border-[var(--border)]">
          <h2 className="text-xl font-semibold text-[var(--foreground)] mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[var(--foreground-subtle)]" />
            Legal & Business
          </h2>
          <p>
            For business inquiries, partnerships, or legal matters:{' '}
            <a href="mailto:dog@bash.dog" className="text-[var(--primary)] hover:underline">
              dog@bash.dog
            </a>
          </p>
          <p className="mt-3 text-sm">
            Response time: We aim to respond within 3-5 business days for non-urgent inquiries.
          </p>
        </section>

        <section className="mt-8 pt-6 border-t border-[var(--border)]">
          <div className="bg-[var(--background-secondary)] rounded-lg p-4 text-sm">
            <p className="font-medium text-[var(--foreground)] mb-2">Response Times</p>
            <ul className="space-y-1 text-[var(--foreground-muted)]">
              <li>• <strong>Content reports:</strong> 24-48 hours</li>
              <li>• <strong>Data requests:</strong> 7-30 days (legal requirement)</li>
              <li>• <strong>General inquiries:</strong> 3-5 business days</li>
              <li>• <strong>Business/Partnerships:</strong> 5-10 business days</li>
            </ul>
          </div>
        </section>

        <section className="border-t border-[var(--border)] pt-6 mt-8 text-sm">
          <div className="flex gap-4">
            <Link href="/privacy" className="text-[var(--foreground-muted)] hover:text-[var(--primary)]">
              Privacy Policy
            </Link>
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
