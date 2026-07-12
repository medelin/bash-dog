'use client'

import { useState, useEffect } from 'react'
import { Shield, ShieldOff, Loader2, CheckCircle, AlertCircle, Copy, Key } from 'lucide-react'

export function TwoFactorSettings() {
  const [isEnabled, setIsEnabled] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [step, setStep] = useState<'check' | 'initial' | 'verify' | 'success' | 'disable'>('check')
  const [qrCode, setQrCode] = useState('')
  const [secret, setSecret] = useState('')
  const [token, setToken] = useState('')
  const [disableToken, setDisableToken] = useState('')
  const [backupCodes, setBackupCodes] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    check2FAStatus()
  }, [])

  const check2FAStatus = async () => {
    try {
      const response = await fetch('/api/auth/2fa/status')
      const data = await response.json()
      setIsEnabled(data.enabled || false)
      setStep(data.enabled ? 'success' : 'initial')
    } catch {
      setStep('initial')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSetup = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/2fa/setup', { method: 'POST' })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Failed to setup 2FA')

      setQrCode(data.qrCode)
      setSecret(data.secret)
      setStep('verify')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to setup 2FA')
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async () => {
    if (token.length !== 6) {
      setError('Token must be 6 digits')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      })

      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Failed to verify 2FA')

      setBackupCodes(data.backupCodes)
      setIsEnabled(true)
      setStep('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify 2FA')
    } finally {
      setLoading(false)
    }
  }

  const handleDisable = async () => {
    if (!disableToken.trim()) {
      setError('Enter your current 2FA code or a backup code')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/2fa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: disableToken.trim() }),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.error || 'Failed to disable 2FA')

      setIsEnabled(false)
      setStep('initial')
      setToken('')
      setDisableToken('')
      setBackupCodes([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable 2FA')
    } finally {
      setLoading(false)
    }
  }

  const copyCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
      </div>
    )
  }

  if (step === 'success' && isEnabled) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-4 rounded-lg bg-[var(--success)]/10 border border-[var(--success)]/30">
          <CheckCircle className="w-5 h-5 text-[var(--success)]" />
          <div>
            <p className="font-medium text-[var(--foreground)]">Two-Factor Authentication Enabled</p>
            <p className="text-sm text-[var(--foreground-muted)]">Your account is protected with 2FA</p>
          </div>
        </div>

        {backupCodes.length > 0 && (
          <div className="p-4 rounded-lg bg-[var(--background)] border border-[var(--border)]">
            <div className="flex justify-between items-center mb-3">
              <h4 className="font-medium text-[var(--foreground)]">Backup Codes</h4>
              <button onClick={copyCodes} className="text-sm text-[var(--primary)] hover:underline flex items-center gap-1">
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied!' : 'Copy all'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 font-mono text-xs">
              {backupCodes.map((code, i) => (
                <div key={i} className="text-[var(--foreground-muted)]">{i + 1}. {code}</div>
              ))}
            </div>
          </div>
        )}

        <button
          onClick={() => setStep('disable')}
          className="btn btn-secondary flex items-center gap-2 text-[var(--error)]"
        >
          <ShieldOff className="w-4 h-4" />
          Disable 2FA
        </button>
      </div>
    )
  }

  if (step === 'disable') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30">
          <p className="text-sm text-[var(--error)]">
            Are you sure you want to disable 2FA? This will make your account less secure.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
            Enter your current 2FA code or a backup code to confirm:
          </label>
          <input
            type="text"
            value={disableToken}
            onChange={(e) => setDisableToken(e.target.value)}
            placeholder="000000"
            maxLength={10}
            className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)]
                     text-[var(--foreground)] text-center text-xl font-mono tracking-widest
                     focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)] text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleDisable}
            disabled={loading || !disableToken.trim()}
            className="btn btn-primary flex items-center gap-2 bg-[var(--error)]"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldOff className="w-4 h-4" />}
            Yes, Disable 2FA
          </button>
          <button
            onClick={() => { setStep('success'); setDisableToken(''); setError('') }}
            className="btn btn-secondary"
          >
            Cancel
          </button>
        </div>
      </div>
    )
  }

  if (step === 'verify') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 mb-4">
          <Key className="w-5 h-5 text-[var(--primary)]" />
          <h3 className="font-medium text-[var(--foreground)]">Verify 2FA Setup</h3>
        </div>

        <div className="flex flex-col sm:flex-row gap-6">
          <div className="flex-shrink-0">
            <p className="text-sm text-[var(--foreground-muted)] mb-2">1. Scan QR code:</p>
            <div className="bg-white p-3 rounded-lg inline-block">
              <img src={qrCode} alt="2FA QR Code" className="w-36 h-36" />
            </div>
          </div>

          <div className="flex-1">
            <p className="text-sm text-[var(--foreground-muted)] mb-2">Or enter code manually:</p>
            <code className="block p-2 bg-[var(--background)] border border-[var(--border)] rounded font-mono text-xs break-all mb-4">
              {secret}
            </code>

            <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
              2. Enter 6-digit code:
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                       text-[var(--foreground)] text-center text-xl font-mono tracking-widest
                       focus:border-[var(--primary)] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)] text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleVerify}
            disabled={loading || token.length !== 6}
            className="btn btn-primary flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
            Verify & Enable
          </button>
          <button onClick={() => setStep('initial')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Shield className="w-5 h-5 text-[var(--primary)]" />
        <div>
          <p className="font-medium text-[var(--foreground)]">Two-Factor Authentication</p>
          <p className="text-sm text-[var(--foreground-muted)]">Add extra security to your admin account</p>
        </div>
      </div>

      <div className="p-4 rounded-lg bg-[var(--background)] border border-[var(--border)]">
        <h4 className="font-medium text-[var(--foreground)] mb-2">How it works:</h4>
        <ol className="list-decimal list-inside space-y-1 text-sm text-[var(--foreground-muted)]">
          <li>Scan a QR code with your authenticator app (Google Authenticator, Authy, etc.)</li>
          <li>Enter a 6-digit code to verify setup</li>
          <li>Save your backup codes in a safe place</li>
          <li>Enter a code from your app when logging in</li>
        </ol>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 text-[var(--error)] text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <button
        onClick={handleSetup}
        disabled={loading}
        className="btn btn-primary flex items-center gap-2"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
        Enable 2FA
      </button>
    </div>
  )
}
