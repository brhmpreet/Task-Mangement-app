import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Card, Alert } from 'antd';
import { authApi } from '../api/client';

export default function Register() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    setError('');
    setLoading(true);
    try {
      await authApi.register(values.username, values.password);
      const { data } = await authApi.login(values.username, values.password);
      localStorage.setItem('token', data.token);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: '2rem auto', padding: '0 1rem' }}>
      <Card title="Register">
        {error && (
          <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Form.Item
            name="username"
            label="Username (alphanumeric only)"
            rules={[
              { required: true, message: 'Username is required' },
              { max: 255, message: 'Max 255 characters' },
              { pattern: /^[a-zA-Z0-9]+$/, message: 'Alphanumeric only' },
            ]}
          >
            <Input autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Password (min 8 characters)"
            rules={[
              { required: true, message: 'Password is required' },
              { min: 8, message: 'Min 8 characters' },
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Register
            </Button>
          </Form.Item>
        </Form>
        <p style={{ marginTop: 16, textAlign: 'center' }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </Card>
    </div>
  );
}
