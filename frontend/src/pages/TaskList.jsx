import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout, Form, Input, Button, List, Alert, Space, Checkbox, Popconfirm } from 'antd';
import { tasksApi } from '../api/client';

const { Header, Content } = Layout;

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCompleted, setEditCompleted] = useState(false);
  const navigate = useNavigate();
  const [createForm] = Form.useForm();

  const loadTasks = async () => {
    try {
      const { data } = await tasksApi.list();
      setTasks(data);
    } catch (err) {
      if (err.response?.status === 401) {
        navigate('/login', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login', { replace: true });
  };

  const handleCreate = async (values) => {
    setError('');
    try {
      const { data } = await tasksApi.create({
        title: values.title.trim(),
        description: values.description?.trim() || undefined,
      });
      setTasks((prev) => [data, ...prev]);
      createForm.resetFields();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task');
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditCompleted(task.completed);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingId) return;
    setError('');
    try {
      const { data } = await tasksApi.update(editingId, {
        title: editTitle.trim(),
        description: editDescription.trim() || undefined,
        completed: editCompleted,
      });
      setTasks((prev) => prev.map((t) => (t.id === editingId ? data : t)));
      setEditingId(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await tasksApi.delete(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete task');
    }
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <Layout style={{ minHeight: '100vh' }}>
        <Content style={{ padding: 24, textAlign: 'center' }}>Loading tasks...</Content>
      </Layout>
    );
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#001529', color: '#fff' }}>
        <span style={{ fontSize: 18, fontWeight: 600 }}>Tasks</span>
        <Button type="primary" ghost onClick={handleLogout}>
          Log out
        </Button>
      </Header>
      <Content style={{ padding: 24, maxWidth: 640, margin: '0 auto', width: '100%' }}>
        {error && (
          <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon closable onClose={() => setError('')} />
        )}

        <Form
          form={createForm}
          layout="inline"
          onFinish={handleCreate}
          style={{ marginBottom: 24, gap: 8 }}
        >
          <Form.Item
            name="title"
            rules={[{ required: true, message: 'Title required' }, { max: 255, message: 'Max 255 characters' }]}
            style={{ flex: 1, minWidth: 160 }}
          >
            <Input placeholder="Task title" maxLength={255} />
          </Form.Item>
          <Form.Item name="description" style={{ flex: 1, minWidth: 160 }}>
            <Input placeholder="Description (optional)" maxLength={1024} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">
              Add task
            </Button>
          </Form.Item>
        </Form>

        <List
          locale={{ emptyText: 'No tasks yet. Add one above.' }}
          dataSource={tasks}
          renderItem={(task) => (
            <List.Item
              actions={
                editingId === task.id
                  ? null
                  : [
                      <Button key="edit" size="small" onClick={() => startEdit(task)}>
                        Edit
                      </Button>,
                      <Popconfirm
                        key="delete"
                        title="Delete this task?"
                        onConfirm={() => handleDelete(task.id)}
                        okText="Delete"
                        cancelText="Cancel"
                        okButtonProps={{ danger: true }}
                      >
                        <Button size="small" danger>
                          Delete
                        </Button>
                      </Popconfirm>,
                    ]
              }
            >
              {editingId === task.id ? (
                <form onSubmit={handleUpdate} style={{ width: '100%' }}>
                  <Space direction="vertical" style={{ width: '100%' }} size="small">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      maxLength={255}
                      placeholder="Title"
                      required
                    />
                    <Input
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      placeholder="Description"
                      maxLength={1024}
                    />
                    <Checkbox checked={editCompleted} onChange={(e) => setEditCompleted(e.target.checked)}>
                      Done
                    </Checkbox>
                    <Space>
                      <Button type="primary" size="small" htmlType="submit">
                        Save
                      </Button>
                      <Button size="small" type="button" onClick={cancelEdit}>
                        Cancel
                      </Button>
                    </Space>
                  </Space>
                </form>
              ) : (
                <List.Item.Meta
                  title={<span style={task.completed ? { textDecoration: 'line-through', color: '#999' } : {}}>{task.title}</span>}
                  description={
                    <>
                      {task.description && <div style={{ marginBottom: 4 }}>{task.description}</div>}
                      <span style={{ fontSize: 12, color: '#999' }}>
                        {task.completed && 'Done · '}
                        {formatDate(task.updatedAt)}
                      </span>
                    </>
                  }
                />
              )}
            </List.Item>
          )}
        />
      </Content>
    </Layout>
  );
}
