import { useMemo, useState } from 'react'
import { Alert, Button, Form, Modal } from 'react-bootstrap'
import { Editor } from 'react-draft-wysiwyg'
import { ContentState, EditorState, convertToRaw } from 'draft-js'
import draftToHtml from 'draftjs-to-html'
import htmlToDraft from 'html-to-draftjs'
import { getPreviewText } from '../utils/mailHelpers'

const getEditorStateFromHtml = (html) => {
  const htmlToDraftParser = htmlToDraft?.default || htmlToDraft
  const blocks = htmlToDraftParser(html)
  const contentState = ContentState.createFromBlockArray(blocks.contentBlocks)
  return EditorState.createWithContent(contentState)
}

function ComposeMailModal({ show, onClose, onSend }) {
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState('')
  const [editorState, setEditorState] = useState(() => getEditorStateFromHtml('<p></p>'))
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const htmlBody = useMemo(
    () => draftToHtml(convertToRaw(editorState.getCurrentContent())),
    [editorState],
  )

  const canSend = to.trim() !== '' && subject.trim() !== '' && getPreviewText(htmlBody) !== ''

  const resetForm = () => {
    setTo('')
    setSubject('')
    setEditorState(getEditorStateFromHtml('<p></p>'))
    setError('')
  }

  const handleSend = async () => {
    setError('')

    if (!canSend) {
      setError('To, subject and message are mandatory.')
      return
    }

    try {
      setSending(true)
      await onSend({
        to: to.trim(),
        subject: subject.trim(),
        body: htmlBody,
        preview: getPreviewText(htmlBody),
      })
      resetForm()
      onClose()
    } catch (err) {
      setError(err.message || 'Failed to send mail.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Modal show={show} onHide={onClose} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Compose Mail</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error ? <Alert variant="danger">{error}</Alert> : null}
        <Form.Group className="mb-3">
          <Form.Label>To</Form.Label>
          <Form.Control
            type="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Receiver email"
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Subject</Form.Label>
          <Form.Control
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
          />
        </Form.Group>
        <div className="editor-shell">
          <Editor
            editorState={editorState}
            onEditorStateChange={setEditorState}
            toolbar={{
              options: ['inline', 'colorPicker', 'list', 'link', 'history'],
              inline: { options: ['bold', 'italic', 'underline'] },
              colorPicker: { colors: ['#000000', '#0d6efd', '#198754', '#ffc107', '#dc3545'] },
            }}
            placeholder="Write your message here..."
            wrapperClassName="wysiwyg-wrapper"
            editorClassName="wysiwyg-editor"
          />
        </div>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSend} disabled={!canSend || sending}>
          {sending ? 'Sending...' : 'Send'}
        </Button>
      </Modal.Footer>
    </Modal>
  )
}

export default ComposeMailModal
