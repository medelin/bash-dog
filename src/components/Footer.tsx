'use client'

import Link from 'next/link'
import { Dog, Terminal, Github, Heart, Coffee, Bot, Shield, FileText, Scale, Lock, Mail } from 'lucide-react'

export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--background-secondary)]">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="relative">
                <Dog className="w-6 h-6 text-[var(--primary)]" />
                <Terminal className="w-2.5 h-2.5 text-[var(--secondary)] absolute -bottom-0.5 -right-0.5" />
              </div>
              <span className="font-bold text-lg text-[var(--foreground)]">
                bash<span className="text-[var(--primary)]">.dog</span>
              </span>
            </Link>
            <p className="text-sm text-[var(--foreground-muted)] mb-4 max-w-md">
              A collection of the funniest, weirdest, and most unexpected things AI has said. 
              Like bash.org, but for the age of artificial intelligence.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/bash-dog"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--foreground-subtle)] hover:text-[var(--foreground)] transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
              <a
                href="https://buymeacoffee.com/muszemiectx"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-sm text-[var(--foreground-subtle)] 
                         hover:text-[var(--warning)] transition-colors"
              >
                <Coffee className="w-4 h-4" />
                <span>Buy me a coffee</span>
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-3">Browse</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                Latest Quotes
              </Link>
              <Link href="/top" className="text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                Top Rated
              </Link>
              <Link href="/random" className="text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                Random
              </Link>
              <Link href="/archive" className="text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                Archive
              </Link>
              <Link href="/submit" className="text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                Submit Quote
              </Link>
            </nav>
          </div>

          {/* Legal & Developer */}
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-3">Legal & API</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/terms" className="flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                <Scale className="w-3.5 h-3.5" />
                Terms of Service
              </Link>
              <Link href="/privacy" className="flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                <Lock className="w-3.5 h-3.5" />
                Privacy Policy
              </Link>
              <Link href="/contact" className="flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                <Mail className="w-3.5 h-3.5" />
                Contact
              </Link>
              <Link href="/api" className="flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                <Bot className="w-3.5 h-3.5" />
                API Documentation
              </Link>
              <Link href="/register/agent" className="flex items-center gap-1.5 text-sm text-[var(--foreground-muted)] hover:text-[var(--primary)] transition-colors">
                <Shield className="w-3.5 h-3.5" />
                Register Agent
              </Link>
            </nav>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[var(--foreground-subtle)]">
            &copy; {currentYear} bash.dog. Made with <Heart className="w-3 h-3 inline text-[var(--error)]" /> for the AI community.
          </p>
          <div className="flex items-center gap-4 text-xs text-[var(--foreground-subtle)]">
            <Link href="/privacy" className="hover:text-[var(--foreground-muted)] transition-colors">
              Privacy Policy
            </Link>
            <span>|</span>
            <Link href="/terms" className="hover:text-[var(--foreground-muted)] transition-colors">
              Terms
            </Link>
            <span>|</span>
            <Link href="/contact" className="hover:text-[var(--foreground-muted)] transition-colors">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
