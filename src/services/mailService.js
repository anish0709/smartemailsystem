import { getMailboxBaseUrl, sanitizeEmailKey } from '../utils/mailHelpers'

const getPath = (boxType, userEmail, mailId = '') => {
  const key = sanitizeEmailKey(userEmail)
  const suffix = mailId ? `/${mailId}` : ''
  return `${getMailboxBaseUrl()}/mails/${boxType}/${key}${suffix}.json`
}

const transformMails = (data) => {
  if (!data) return []

  return Object.entries(data)
    .map(([id, value]) => ({ id, ...value }))
    .sort((a, b) => b.createdAt - a.createdAt)
}

export const fetchBoxMails = async (boxType, userEmail) => {
  const response = await fetch(getPath(boxType, userEmail))
  if (!response.ok) {
    throw new Error(`Unable to fetch ${boxType} mails.`)
  }

  const data = await response.json()
  return transformMails(data)
}

export const sendMail = async ({ from, to, subject, body, preview }) => {
  const mailId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
  const payload = {
    from,
    to,
    subject,
    body,
    preview,
    createdAt: Date.now(),
    isRead: false,
  }

  const inboxRequest = fetch(getPath('inbox', to, mailId), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const sentRequest = fetch(getPath('sent', from, mailId), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const [inboxResponse, sentResponse] = await Promise.all([inboxRequest, sentRequest])

  if (!inboxResponse.ok || !sentResponse.ok) {
    throw new Error('Unable to send the mail. Please try again.')
  }
}

export const markMailAsRead = async (userEmail, mailId) => {
  const response = await fetch(getPath('inbox', userEmail, mailId), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isRead: true }),
  })

  if (!response.ok) {
    throw new Error('Unable to mark mail as read.')
  }
}

export const deleteMail = async (boxType, userEmail, mailId) => {
  const response = await fetch(getPath(boxType, userEmail, mailId), {
    method: 'DELETE',
  })

  if (!response.ok) {
    throw new Error('Unable to delete mail.')
  }
}
