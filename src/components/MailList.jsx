import { Badge, Button, ListGroup } from 'react-bootstrap'

function MailList({ mails, isInbox, onOpenMail, onDeleteMail }) {
  if (!mails.length) {
    return <p className="text-muted mt-3">No mails found.</p>
  }

  return (
    <ListGroup className="mt-3">
      {mails.map((mail) => (
        <ListGroup.Item key={mail.id} className="mail-item">
          <div className="mail-content" onClick={() => onOpenMail(mail)}>
            <div className="d-flex align-items-center gap-2">
              {isInbox && !mail.isRead ? <span className="blue-dot" /> : null}
              <strong>{isInbox ? mail.from : mail.to}</strong>
              <Badge bg="light" text="dark">
                {mail.subject}
              </Badge>
            </div>
            <small className="text-muted">{mail.preview || 'No preview available'}</small>
          </div>
          <Button variant="outline-danger" size="sm" onClick={() => onDeleteMail(mail.id)}>
            Delete
          </Button>
        </ListGroup.Item>
      ))}
    </ListGroup>
  )
}

export default MailList
