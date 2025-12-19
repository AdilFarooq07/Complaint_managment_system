import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Complaints.css';

const ComplaintsList = ({ user }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    priority: ''
  });

  useEffect(() => {
    fetchComplaints();
  }, [filters]);

  const fetchComplaints = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);
      if (filters.priority) params.append('priority', filters.priority);

      const res = await axios.get(`/complaints?${params.toString()}`);
      setComplaints(res.data);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const clearFilters = () => {
    setFilters({ status: '', category: '', priority: '' });
  };

  if (loading) {
    return <div className="loading">Loading complaints...</div>;
  }

  return (
    <div className="complaints-list">
      <div className="page-header">
        <h1>Complaints</h1>
        <Link to="/complaints/new" className="btn btn-primary">
          New Complaint
        </Link>
      </div>

      <div className="card">
        <div className="card-header">Filters</div>
        <div className="filters">
          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              className="form-control"
              value={filters.status}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              className="form-control"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="Technical">Technical</option>
              <option value="Billing">Billing</option>
              <option value="Service">Service</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              className="form-control"
              value={filters.priority}
              onChange={handleFilterChange}
            >
              <option value="">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <button onClick={clearFilters} className="btn btn-secondary">
            Clear Filters
          </button>
        </div>
      </div>

      {complaints.length === 0 ? (
        <div className="card">
          <p>No complaints found.</p>
        </div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                {(user.role === 'admin' || user.role === 'staff') && <th>User</th>}
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>#{complaint.id}</td>
                  <td>
                    <Link to={`/complaints/${complaint.id}`}>
                      {complaint.title}
                    </Link>
                  </td>
                  {(user.role === 'admin' || user.role === 'staff') && (
                    <td>{complaint.user_name}</td>
                  )}
                  <td>{complaint.category}</td>
                  <td>
                    <span className={`badge badge-${complaint.status.replace('_', '-')}`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${complaint.priority}`}>
                      {complaint.priority}
                    </span>
                  </td>
                  <td>{new Date(complaint.created_at).toLocaleDateString()}</td>
                  <td>
                    <Link to={`/complaints/${complaint.id}`} className="btn btn-sm btn-primary">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ComplaintsList;

