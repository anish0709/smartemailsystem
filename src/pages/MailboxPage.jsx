import { useCallback, useEffect, useMemo, useState } from 'react'
import { Badge, Button, Card, Col, Container, Row } from 'react-bootstrap'
import { Navigate, useNavigate } from 'react-router-dom'
import ComposeMailModal from '../components/ComposeMailModal'
import MailList from '../components/MailList'
import ReadMailModal from '../components/ReadMailModal'
import { deleteMail, fetchBoxMails, markMailAsRead, sendMail } from '../services/mailService'

function MailboxPage() {
  const navigate = useNavigate()
  const userEmail = localStorage.getItem('userEmail')
  const [activeBox, setActiveBox] = useState('inbox')
  const [inboxMails, setInboxMails] = useState([])
  const [sentMails, setSentMails] = useState([])
  const [selectedMail, setSelectedMail] = useState(null)
  const [showCompose, setShowCompose] = useState(false)
  const [showReadMail, setShowReadMail] = useState(false)
  const [error, setError] = useState('')

  const unreadCount = useMemo(
    () => inboxMails.filter((mail) => !mail.isRead).length,
    [inboxMails],
  )

  const loadMails = useCallback(async () => {
    if (!userEmail) return

    try {
      const [inbox, sent] = await Promise.all([
        fetchBoxMails('inbox', userEmail),
        fetchBoxMails('sent', userEmail),
      ])

      setInboxMails(inbox)
      setSentMails(sent)
      setError('')
    } catch (err) {
      setError(err.message || 'Unable to fetch mails.')
    }
  }, [userEmail])

  useEffect(() => {
    loadMails()
    const intervalId = setInterval(loadMails, 2000)
    return () => clearInterval(intervalId)
  }, [loadMails])

  const handleSend = async (mailData) => {
    await sendMail({ ...mailData, from: userEmail })
    await loadMails()
  }

  const handleOpenMail = async (mail) => {
    if (activeBox === 'inbox' && !mail.isRead) {
      try {
        await markMailAsRead(userEmail, mail.id)
        setInboxMails((prev) =>
          prev.map((item) => (item.id === mail.id ? { ...item, isRead: true } : item)),
        )
      } catch (err) {
        setError(err.message || 'Unable to mark as read.')
      }
    }

    setSelectedMail(mail)
    setShowReadMail(true)
  }

  const handleDelete = async (mailId) => {
    try {
      await deleteMail(activeBox, userEmail, mailId)
      if (activeBox === 'inbox') {
        setInboxMails((prev) => prev.filter((mail) => mail.id !== mailId))
      } else {
        setSentMails((prev) => prev.filter((mail) => mail.id !== mailId))
      }
    } catch (err) {
      setError(err.message || 'Unable to delete mail.')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('userEmail')
    navigate('/login')
  }

  if (!userEmail) return <Navigate to="/login" replace />

  return (
    <Container fluid className="mailbox-page p-3 p-md-4">
      <Row>
        <Col md={3} lg={2} className="mb-3 mb-md-0">
          <Card className="h-100">
            <Card.Body className="d-flex flex-column gap-2">
              <Button onClick={() => setShowCompose(true)}>Compose</Button>
              <Button
                variant={activeBox === 'inbox' ? 'primary' : 'outline-primary'}
                onClick={() => setActiveBox('inbox')}
              >
                Inbox <Badge bg="light" text="dark">{unreadCount}</Badge>
              </Button>
              <Button
                variant={activeBox === 'sent' ? 'primary' : 'outline-primary'}
                onClick={() => setActiveBox('sent')}
              >
                Sent
              </Button>
              <Button variant="outline-danger" className="mt-auto" onClick={handleLogout}>
                Logout
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={9} lg={10}>
          <Card>
            <Card.Body>
              <h4>{activeBox === 'inbox' ? 'Welcome to your mail box' : 'Sent Mails'}</h4>
              {error ? <p className="text-danger mt-2">{error}</p> : null}
              <MailList
                mails={activeBox === 'inbox' ? inboxMails : sentMails}
                isInbox={activeBox === 'inbox'}
                onOpenMail={handleOpenMail}
                onDeleteMail={handleDelete}
              />
            </Card.Body>
          </Card>
        </Col>
      </Row>
      <ComposeMailModal show={showCompose} onClose={() => setShowCompose(false)} onSend={handleSend} />
      <ReadMailModal
        show={showReadMail}
        onClose={() => setShowReadMail(false)}
        mail={selectedMail}
        isInbox={activeBox === 'inbox'}
      />
    </Container>
  )
}

export default MailboxPage
