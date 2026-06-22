'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function TwoFactorSetupPage() {
  const router = useRouter();
  const [step, setStep] = useState<'initial' | 'setup' | 'verify' | 'success'>('initial');
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [token, setToken] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSetup = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/2fa/setup', {
        method: 'POST',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to setup 2FA');
      }

      setQrCode(data.qrCode);
      setSecret(data.secret);
      setStep('verify');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to setup 2FA');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (token.length !== 6) {
      setError('Token must be 6 digits');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to verify 2FA');
      }

      setBackupCodes(data.backupCodes);
      setStep('success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to verify 2FA');
    } finally {
      setLoading(false);
    }
  };

  const copyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join('\n'));
  };

  if (step === 'success') {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg p-8">
          <div className="flex items-center gap-3 mb-6">
            <CheckCircle className="w-8 h-8 text-[var(--success)]" />
            <h1 className="text-2xl font-bold text-[var(--foreground)]">2FA Enabled!</h1>
          </div>

          <p className="text-[var(--foreground-muted)] mb-6">
            Two-factor authentication is now enabled on your account. Save these backup codes in a safe place.
          </p>

          <div className="bg-[var(--background)] border border-[var(--border)] rounded p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-[var(--foreground)]">Backup Codes</h3>
              <button
                onClick={copyBackupCodes}
                className="text-sm text-[var(--primary)] hover:underline"
              >
                Copy all
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono text-sm">
              {backupCodes.map((code, index) => (
                <div key={index} className="text-[var(--foreground-muted)]">
                  {index + 1}. {code}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[var(--warning)]/10 border border-[var(--warning)]/30 rounded p-4 mb-6">
            <p className="text-sm text-[var(--warning)]">
              ⚠️ Store these codes securely. Each code can only be used once if you lose access to your authenticator app.
            </p>
          </div>

          <button
            onClick={() => router.push('/profile')}
            className="btn btn-primary"
          >
            Back to Profile
          </button>
        </div>
      </div>
    );
  }

  if (step === 'verify') {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg p-8">
          <h1 className="text-2xl font-bold text-[var(--foreground)] mb-6">
            Verify 2FA Setup
          </h1>

          <div className="mb-6">
            <p className="text-[var(--foreground-muted)] mb-4">
              1. Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
            </p>
            <div className="bg-white p-4 rounded inline-block">
              <img src={qrCode} alt="2FA QR Code" className="w-48 h-48" />
            </div>
          </div>

          <div className="mb-6">
            <p className="text-[var(--foreground-muted)] mb-2">
              Or enter this code manually:
            </p>
            <code className="bg-[var(--background)] border border-[var(--border)] px-3 py-2 rounded font-mono text-sm">
              {secret}
            </code>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-[var(--foreground)] mb-2">
              2. Enter the 6-digit code from your app
            </label>
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="000000"
              maxLength={6}
              className="w-full px-4 py-2 rounded-lg bg-[var(--input)] border border-[var(--border)] 
                       text-[var(--foreground)] text-center text-2xl font-mono tracking-widest
                       focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 
                          text-[var(--error)] text-sm flex items-center gap-2">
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
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                'Verify & Enable'
              )}
            </button>
            <button
              onClick={() => setStep('initial')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <div className="bg-[var(--background-secondary)] border border-[var(--border)] rounded-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-8 h-8 text-[var(--primary)]" />
          <h1 className="text-2xl font-bold text-[var(--foreground)]">Two-Factor Authentication</h1>
        </div>

        <p className="text-[var(--foreground-muted)] mb-6">
          Add an extra layer of security to your account by enabling two-factor authentication (2FA).
          You'll need an authenticator app like Google Authenticator or Authy.
        </p>

        <div className="bg-[var(--background)] border border-[var(--border)] rounded p-4 mb-6">
          <h3 className="font-semibold text-[var(--foreground)] mb-2">How it works:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-[var(--foreground-muted)]">
            <li>Scan a QR code with your authenticator app</li>
            <li>Enter a 6-digit code to verify setup</li>
            <li>Save your backup codes</li>
            <li>Enter a code from your app when logging in</li>
          </ol>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-[var(--error)]/10 border border-[var(--error)]/30 
                        text-[var(--error)] text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <button
          onClick={handleSetup}
          disabled={loading}
          className="btn btn-primary flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Setting up...
            </>
          ) : (
            <>
              <Shield className="w-4 h-4" />
              Enable 2FA
            </>
          )}
        </button>
      </div>
    </div>
  );
}
