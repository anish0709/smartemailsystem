import { createUserWithEmailAndPassword } from 'firebase/auth'
import { useState } from 'react'
import { Alert, Button, Card, Col, Container, Form, Row } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { auth } from '../firebase'

function SignupPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const allFieldsFilled = Object.values(formData).every((value) => value.trim() !== '')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!allFieldsFilled) {
      setError('All fields are mandatory.')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password and Confirm Password must match.')
      return
    }

    try {
      setLoading(true)
      await createUserWithEmailAndPassword(auth, formData.email, formData.password)
      console.log('User has successfully signed up.')
      navigate('/login')
    } catch (err) {
      setError(err.message || 'Unable to sign up. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container className="auth-page">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <Card className="shadow-sm">
            <Card.Body className="p-4">
              <h3 className="text-center mb-4">Sign Up</h3>
              {error ? <Alert variant="danger">{error}</Alert> : null}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                  />
                </Form.Group>
                <Form.Group className="mb-4">
                  <Form.Label>Confirm Password</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm password"
                  />
                </Form.Group>
                <Button className="w-100" type="submit" disabled={!allFieldsFilled || loading}>
                  {loading ? 'Signing up...' : 'Sign Up'}
                </Button>
              </Form>
              <p className="mt-3 text-center mb-0">
                Already have an account? <Link to="/login">Login</Link>
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default SignupPage
