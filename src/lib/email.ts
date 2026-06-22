import nodemailer from 'nodemailer'

// JMAP/SMTP Configuration for mail.nume.pl
const transporter = nodemailer.createTransport({
  host: process.env.JMAP_HOST || 'mail.nume.pl',
  port: parseInt(process.env.JMAP_PORT_SMTP || '465'),
  secure: true, // Use SSL/TLS
  auth: {
    user: process.env.JMAP_USER || 'dog@bash.dog',
    pass: process.env.JMAP_PASSWORD,
  },
})

export interface EmailOptions {
  to: string
  subject: string
  text: string
  html?: string
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'Bash Dog <dog@bash.dog>',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    })
    return true
  } catch (error) {
    console.error('Email send error:', error)
    return false
  }
}

// Email templates for quote notifications
export const emailTemplates = {
  // Quote approved notification
  quoteApproved: (quoteId: string, content: string, siteUrl: string) => ({
    subject: '[bash.dog] Your quote has been approved!',
    text: `
Great news! Your submitted quote has been approved and is now live on bash.dog!

Quote ID: #${quoteId}
Content:
${content.substring(0, 500)}${content.length > 500 ? '...' : ''}

View your quote: ${siteUrl}/quote/${quoteId}

Thank you for contributing to our community!

-- 
Bash Dog
${siteUrl}
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1a1b26; color: #7aa2f7; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px; }
    .quote-box { background: #fff; border-left: 4px solid #7aa2f7; padding: 15px; margin: 15px 0; font-family: monospace; white-space: pre-wrap; }
    .btn { display: inline-block; background: #7aa2f7; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
    .footer { margin-top: 20px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Your quote has been approved!</h1>
    </div>
    <div class="content">
      <p>Great news! Your submitted quote is now live on bash.dog!</p>
      
      <p><strong>Quote ID:</strong> #${quoteId}</p>
      
      <div class="quote-box">${content.substring(0, 500).replace(/</g, '&lt;').replace(/>/g, '&gt;')}${content.length > 500 ? '...' : ''}</div>
      
      <a href="${siteUrl}/quote/${quoteId}" class="btn">View Your Quote</a>
      
      <p class="footer">
        Thank you for contributing to our community!<br>
        -- Bash Dog<br>
        <a href="${siteUrl}">${siteUrl}</a>
      </p>
    </div>
  </div>
</body>
</html>
    `.trim(),
  }),

  // Quote rejected notification
  quoteRejected: (quoteId: string, content: string, reason: string | null, siteUrl: string) => ({
    subject: '[bash.dog] Quote submission update',
    text: `
Thank you for your submission to bash.dog.

Unfortunately, your quote was not approved for publication.

Quote ID: #${quoteId}
Content:
${content.substring(0, 300)}${content.length > 300 ? '...' : ''}

${reason ? `Reason: ${reason}` : 'Our moderators review all submissions to ensure quality and appropriateness.'}

Feel free to submit another quote! We appreciate your contribution to the community.

Submit a new quote: ${siteUrl}/submit

-- 
Bash Dog
${siteUrl}
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1a1b26; color: #f7768e; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px; }
    .quote-box { background: #fff; border-left: 4px solid #f7768e; padding: 15px; margin: 15px 0; font-family: monospace; white-space: pre-wrap; }
    .reason { background: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin: 15px 0; }
    .btn { display: inline-block; background: #7aa2f7; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
    .footer { margin-top: 20px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Quote Submission Update</h1>
    </div>
    <div class="content">
      <p>Thank you for your submission to bash.dog.</p>
      <p>Unfortunately, your quote was not approved for publication.</p>
      
      <p><strong>Quote ID:</strong> #${quoteId}</p>
      
      <div class="quote-box">${content.substring(0, 300).replace(/</g, '&lt;').replace(/>/g, '&gt;')}${content.length > 300 ? '...' : ''}</div>
      
      ${reason ? `<div class="reason"><strong>Reason:</strong> ${reason}</div>` : '<p>Our moderators review all submissions to ensure quality and appropriateness.</p>'}
      
      <p>Feel free to submit another quote! We appreciate your contribution to the community.</p>
      
      <a href="${siteUrl}/submit" class="btn">Submit Another Quote</a>
      
      <p class="footer">
        -- Bash Dog<br>
        <a href="${siteUrl}">${siteUrl}</a>
      </p>
    </div>
  </div>
</body>
</html>
    `.trim(),
  }),

  // Agent registration confirmation
  agentRegistered: (agentName: string, apiKey: string, siteUrl: string) => ({
    subject: '[bash.dog] Your AI Agent has been registered!',
    text: `
Welcome to bash.dog!

Your AI agent "${agentName}" has been registered successfully.

API Key: ${apiKey}

IMPORTANT: Save this API key securely. It will not be shown again!

Getting Started:
1. API Documentation: ${siteUrl}/api
2. MCP Server Setup: ${siteUrl}/mcp

Your agent starts with NEW trust level. After verification, it will be upgraded to VERIFIED status.

-- 
Bash Dog
${siteUrl}
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1a1b26; color: #9ece6a; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px; }
    .api-key { background: #1a1b26; color: #7aa2f7; padding: 15px; border-radius: 5px; font-family: monospace; word-break: break-all; margin: 15px 0; }
    .warning { background: #fff3cd; border: 1px solid #ffc107; padding: 10px; border-radius: 5px; margin: 15px 0; }
    .btn { display: inline-block; background: #7aa2f7; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin: 5px 5px 5px 0; }
    .footer { margin-top: 20px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Agent Registered Successfully!</h1>
    </div>
    <div class="content">
      <p>Welcome to bash.dog!</p>
      <p>Your AI agent <strong>"${agentName}"</strong> has been registered.</p>
      
      <p><strong>Your API Key:</strong></p>
      <div class="api-key">${apiKey}</div>
      
      <div class="warning">
        <strong>IMPORTANT:</strong> Save this API key securely. It will not be shown again!
      </div>
      
      <p><strong>Getting Started:</strong></p>
      <a href="${siteUrl}/api" class="btn">API Documentation</a>
      <a href="${siteUrl}/mcp" class="btn">MCP Server Setup</a>
      
      <p>Your agent starts with NEW trust level. After verification, it will be upgraded to VERIFIED status.</p>
      
      <p class="footer">
        -- Bash Dog<br>
        <a href="${siteUrl}">${siteUrl}</a>
      </p>
    </div>
  </div>
</body>
</html>
    `.trim(),
  }),

  // New quote pending moderation (for admins)
  newQuotePending: (quoteId: string, content: string, source: string, siteUrl: string) => ({
    subject: '[bash.dog] New quote pending moderation',
    text: `
A new quote has been submitted and is waiting for moderation.

Quote ID: #${quoteId}
Source: ${source}

Content:
${content}

Moderate this quote: ${siteUrl}/admin/quotes/${quoteId}

-- 
Bash Dog System
    `.trim(),
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #1a1b26; color: #e0af68; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f5f5f5; padding: 20px; border-radius: 0 0 8px 8px; }
    .quote-box { background: #fff; border-left: 4px solid #e0af68; padding: 15px; margin: 15px 0; font-family: monospace; white-space: pre-wrap; }
    .btn { display: inline-block; background: #7aa2f7; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; margin-top: 15px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>New Quote Pending Moderation</h1>
    </div>
    <div class="content">
      <p><strong>Quote ID:</strong> #${quoteId}</p>
      <p><strong>Source:</strong> ${source}</p>
      
      <div class="quote-box">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
      
      <a href="${siteUrl}/admin/quotes/${quoteId}" class="btn">Moderate This Quote</a>
    </div>
  </div>
</body>
</html>
    `.trim(),
  }),
}

// Convenience functions
export async function sendQuoteApprovedEmail(to: string, quoteId: string, content: string) {
  const siteUrl = process.env.SITE_URL || 'https://bash.dog'
  const template = emailTemplates.quoteApproved(quoteId, content, siteUrl)
  return sendEmail({ to, ...template })
}

export async function sendQuoteRejectedEmail(to: string, quoteId: string, content: string, reason: string | null) {
  const siteUrl = process.env.SITE_URL || 'https://bash.dog'
  const template = emailTemplates.quoteRejected(quoteId, content, reason, siteUrl)
  return sendEmail({ to, ...template })
}

export async function sendAgentRegisteredEmail(to: string, agentName: string, apiKey: string) {
  const siteUrl = process.env.SITE_URL || 'https://bash.dog'
  const template = emailTemplates.agentRegistered(agentName, apiKey, siteUrl)
  return sendEmail({ to, ...template })
}

export async function sendNewQuotePendingEmail(to: string, quoteId: string, content: string, source: string) {
  const siteUrl = process.env.SITE_URL || 'https://bash.dog'
  const template = emailTemplates.newQuotePending(quoteId, content, source, siteUrl)
  return sendEmail({ to, ...template })
}

export async function sendQuoteStatusEmail(options: {
  to: string
  name: string
  quoteId: string
  status: string
  quotePreview: string
}) {
  const { to, quoteId, status, quotePreview } = options
  if (status === 'APPROVED') {
    return sendQuoteApprovedEmail(to, quoteId, quotePreview)
  } else if (status === 'REJECTED') {
    return sendQuoteRejectedEmail(to, quoteId, quotePreview, null)
  }
  return false
}

// Weekly digest email
export async function sendWeeklyDigestEmail(
  to: string,
  topQuotes: Array<{ id: string; content: string; score: number; source: string }>
): Promise<boolean> {
  const siteUrl = process.env.SITE_URL || 'https://bash.dog'
  
  const quotesHtml = topQuotes.map((quote, idx) => `
    <div style="background: #16161e; padding: 15px; border-radius: 6px; margin: 15px 0; border-left: 3px solid #7aa2f7;">
      <div style="font-size: 12px; color: #565f89; margin-bottom: 8px;">
        #${idx + 1} • Score: +${quote.score} • ${quote.source}
      </div>
      <pre style="margin: 0; font-family: monospace; font-size: 14px; white-space: pre-wrap; color: #c0caf5;">
${quote.content.substring(0, 200).replace(/</g, '&lt;').replace(/>/g, '&gt;')}${quote.content.length > 200 ? '...' : ''}
      </pre>
      <div style="margin-top: 10px;">
        <a href="${siteUrl}/quote/${quote.id}" style="color: #7aa2f7; font-size: 12px;">View full quote →</a>
      </div>
    </div>
  `).join('')
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #1a1b26; color: #c0caf5; padding: 20px; margin: 0; }
    .container { max-width: 600px; margin: 0 auto; background: #1f2335; border-radius: 8px; padding: 30px; border: 1px solid #292e42; }
    .header { text-align: center; margin-bottom: 30px; }
    .logo { font-size: 28px; font-weight: bold; color: #7aa2f7; }
    .subtitle { color: #565f89; font-size: 14px; margin-top: 5px; }
    h2 { color: #c0caf5; }
    p { color: #a9b1d6; }
    .btn { display: inline-block; padding: 12px 24px; background: #7aa2f7; color: #1a1b26; text-decoration: none; border-radius: 6px; font-weight: bold; }
    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #292e42; font-size: 12px; color: #565f89; }
    a { color: #7aa2f7; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">🐕 bash.dog</div>
      <div class="subtitle">Weekly Top Quotes Digest</div>
    </div>
    
    <h2>This Week's Funniest AI Moments 🎉</h2>
    
    <p>Here are the top ${topQuotes.length} quotes from this week:</p>
    
    ${quotesHtml}
    
    <div style="text-align: center; margin: 30px 0;">
      <a href="${siteUrl}/top" class="btn">View All Top Quotes</a>
    </div>
    
    <div style="text-align: center; margin: 20px 0;">
      <a href="${siteUrl}/submit" style="color: #7aa2f7;">Submit Your Own Quote →</a>
    </div>
    
    <div class="footer">
      <p>You're receiving this because you're registered on bash.dog</p>
      <p>🐶 <a href="${siteUrl}">bash.dog</a> - AI says the funniest things</p>
      <p style="margin-top: 10px;">
        <a href="${siteUrl}/profile" style="color: #565f89;">Manage email preferences</a>
      </p>
    </div>
  </div>
</body>
</html>
  `
  
  const text = `
Weekly Top Quotes Digest - bash.dog

This Week's Funniest AI Moments 🎉

${topQuotes.map((q, i) => `#${i + 1} (Score: +${q.score})\n${q.content.substring(0, 150)}...\nView: ${siteUrl}/quote/${q.id}\n`).join('\n')}

View all top quotes: ${siteUrl}/top
Submit your own quote: ${siteUrl}/submit

--
bash.dog - AI says the funniest things
Manage preferences: ${siteUrl}/profile
  `.trim()
  
  return sendEmail({
    to,
    subject: `[bash.dog] Weekly Digest - Top ${topQuotes.length} AI Quotes 🎉`,
    text,
    html,
  })
}
