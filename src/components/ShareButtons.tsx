'use client'

import { useState } from 'react'
import { Twitter, Facebook, Linkedin, MessageCircle, Send, Check, Copy, Share2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

interface ShareButtonsProps {
  quoteId: string
  quoteContent: string
}

interface SocialPlatform {
  name: string
  icon: React.ReactNode
  getUrl: (url: string, text: string) => string
  platformId: string
}

export function ShareButtons({ quoteId, quoteContent }: ShareButtonsProps) {
  const t = useTranslations('quote')
  const [copied, setCopied] = useState(false)
  const shareUrl = `https://bash.dog/quote/${quoteId}`
  const shareText = `"${quoteContent.substring(0, 150)}${quoteContent.length > 150 ? '...' : ''}" - bash.dog`

  const platforms: SocialPlatform[] = [
    {
      name: 'Twitter',
      platformId: 'TWITTER',
      icon: <Twitter className="w-4 h-4" />,
      getUrl: (url, text) => `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    },
    {
      name: 'Facebook',
      platformId: 'FACEBOOK',
      icon: <Facebook className="w-4 h-4" />,
      getUrl: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    },
    {
      name: 'LinkedIn',
      platformId: 'LINKEDIN',
      icon: <Linkedin className="w-4 h-4" />,
      getUrl: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    },
    {
      name: 'WhatsApp',
      platformId: 'WHATSAPP',
      icon: <MessageCircle className="w-4 h-4" />,
      getUrl: (url, text) => `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`
    },
    {
      name: 'Telegram',
      platformId: 'TELEGRAM',
      icon: <Send className="w-4 h-4" />,
      getUrl: (url, text) => `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`
    }
  ]

  const handleShare = async (platform: SocialPlatform) => {
    const url = platform.getUrl(shareUrl, shareText)
    window.open(url, '_blank', 'width=600,height=400')
    
    await fetch('/api/shares', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteId, platform: platform.platformId })
    })
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Funny AI Quote',
          text: shareText,
          url: shareUrl,
        })
        await fetch('/api/shares', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quoteId, platform: 'NATIVE' })
        })
      } catch (err) {
        console.log('Share cancelled')
      }
    }
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    
    await fetch('/api/shares', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteId, platform: 'COPY' })
    })
  }

  return (
    <div className="flex items-center gap-1 flex-wrap">
      {platforms.map((platform) => (
        <button
          key={platform.name}
          onClick={() => handleShare(platform)}
          className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] 
                     hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)]
                     transition-all duration-200"
          title={`Share on ${platform.name}`}
          aria-label={`Share on ${platform.name}`}
        >
          {platform.icon}
        </button>
      ))}
      
      {(typeof window !== 'undefined') && ('share' in window.navigator) && (window.navigator.share !== undefined) && (
        <button
          onClick={handleNativeShare}
          className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] 
                     hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)]
                     transition-all duration-200"
          title={t('share')}
          aria-label={t('share')}
        >
          <Share2 className="w-4 h-4" />
        </button>
      )}
      
      <button
        onClick={handleCopy}
        className="p-2 rounded-lg bg-[var(--background)] border border-[var(--border)] 
                   hover:bg-[var(--primary)] hover:text-white hover:border-[var(--primary)]
                   transition-all duration-200"
        title={copied ? t('copied') : t('copy')}
        aria-label={t('copy')}
      >
        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
      </button>
    </div>
  )
}
