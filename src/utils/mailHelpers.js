export const sanitizeEmailKey = (email) => email.replace(/[.@]/g, '_')

export const getMailboxBaseUrl = () => {
  const url = import.meta.env.VITE_FIREBASE_DATABASE_URL
  return url?.endsWith('/') ? url.slice(0, -1) : url
}

export const getPreviewText = (htmlBody) => {
  const tempNode = document.createElement('div')
  tempNode.innerHTML = htmlBody
  return (tempNode.textContent || tempNode.innerText || '').trim().slice(0, 100)
}
