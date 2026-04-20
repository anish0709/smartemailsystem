import { Modal } from 'react-bootstrap'

function ReadMailModal({ show, onClose, mail, isInbox }) {
  if (!mail) return null

  return (
    <Modal show={show} onHide={onClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{mail.subject}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p className="mb-1">
          <strong>{isInbox ? 'From:' : 'To:'}</strong> {isInbox ? mail.from : mail.to}
        </p>
        <hr />
        <div dangerouslySetInnerHTML={{ __html: mail.body }} />
      </Modal.Body>
    </Modal>
  )
}

export default ReadMailModal
