import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Complaints.css';

const ComplaintDetail = ({ user }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [assignableUsers, setAssignableUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchComplaint();
    if (user.role === 'admin' || user.role === 'staff') {
      fetchAssignableUsers();
    }
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await axios.get(`/complaints/${id}`);
      setComplaint(res.data);
      setFormData({
        status: res.data.status,
        priority: res.data.priority,
        assigned_to: res.data.assigned_to || '',
        resolution: res.data.resolution || ''
      });
    } catch (error) {
      console.error('Error fetching complaint:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignableUsers = async () => {
    try {
      const res = await axios.get('/users/assignable');
      setAssignableUsers(res.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleUpdate = async () => {
    setError('');
    try {
      const res = await axios.put(`/complaints/${id}`, formData);
      setComplaint(res.data);
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update complaint');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await axios.delete(`/complaints/${id}`);
        navigate('/complaints');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete complaint');
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading complaint...</div>;
  }

  if (!complaint) {
    return <div className="card">Complaint not found</div>;
  }

  const canEdit = user.role === 'admin' || user.role === 'staff' || user.id === complaint.user_id;

  return (
    <div className="complaint-detail">
      <div className="page-header">
        <h1>Complaint #{complaint.id}</h1>
        <div>
          {canEdit && !editing && (
            <button onClick={() => setEditing(true)} className="btn btn-primary">
              Edit
            </button>
          )}
          {user.role === 'admin' && (
            <button onClick={handleDelete} className="btn btn-danger" style={{ marginLeft: '10px' }}>
              Delete
            </button>
          )}
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="card">
        <div className="complaint-header">
          <h2>{complaint.title}</h2>
          <div className="complaint-badges">
            <span className={`badge badge-${complaint.status.replace('_', '-')}`}>
              {complaint.status.replace('_', ' ')}
            </span>
            <span className={`badge badge-${complaint.priority}`}>
              {complaint.priority}
            </span>
          </div>
        </div>

        <div className="complaint-info">
          <div className="info-row">
            <strong>Category:</strong> {complaint.category}
          </div>
          <div className="info-row">
            <strong>Created:</strong> {new Date(complaint.created_at).toLocaleString()}
          </div>
          <div className="info-row">
            <strong>Updated:</strong> {new Date(complaint.updated_at).toLocaleString()}
          </div>
          {(user.role === 'admin' || user.role === 'staff') && (
            <div className="info-row">
              <strong>Created by:</strong> {complaint.user_name} ({complaint.user_email})
            </div>
          )}
          {complaint.assigned_name && (
            <div className="info-row">
              <strong>Assigned to:</strong> {complaint.assigned_name}
            </div>
          )}
        </div>

        <div className="complaint-description">
          <h3>Description</h3>
          <p>{complaint.description}</p>
        </div>

        {(user.role === 'admin' || user.role === 'staff') && editing && (
          <div className="complaint-edit">
            <h3>Update Complaint</h3>
            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select
                name="priority"
                className="form-control"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="form-group">
              <label>Assign To</label>
              <select
                name="assigned_to"
                className="form-control"
                value={formData.assigned_to}
                onChange={handleChange}
              >
                <option value="">Unassigned</option>
                {assignableUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Resolution</label>
              <textarea
                name="resolution"
                className="form-control"
                value={formData.resolution}
                onChange={handleChange}
                rows="4"
                placeholder="Enter resolution details..."
              />
            </div>
            <div className="form-actions">
              <button onClick={handleUpdate} className="btn btn-success">
                Save Changes
              </button>
              <button onClick={() => setEditing(false)} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        )}

        {complaint.resolution && (
          <div className="complaint-resolution">
            <h3>Resolution</h3>
            <p>{complaint.resolution}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComplaintDetail;

