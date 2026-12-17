'use client'

import { useState } from 'react'

/** Native share sheet on phones; copies the link elsewhere */
export default function ShareButton({ url, title, text, className }: { url: string; title: string; text: string; className?: string }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ url, title, text })
        return
      } catch {
        // dismissed — fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link:', url)
    }
  }

  return (
    <button type="button" onClick={share} className={className}>
      {copied ? 'Link copied ✓' : 'Share'}
    </button>
  )
}
