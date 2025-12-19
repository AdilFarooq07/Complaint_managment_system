import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = ({ user }) => {
  const [stats, setStats] = useState(null);
  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, complaintsRes] = await Promise.all([
        axios.get('/complaints/stats/overview'),
        axios.get('/complaints?limit=5')
      ]);
      setStats(statsRes.data);
      setRecentComplaints(complaintsRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <p className="welcome-message">Welcome back, {user.name}!</p>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.total || 0}</div>
            <div className="stat-label">Total Complaints</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-value">{stats.pending || 0}</div>
            <div className="stat-label">Pending</div>
          </div>
          <div className="stat-card in-progress">
            <div className="stat-value">{stats.in_progress || 0}</div>
            <div className="stat-label">In Progress</div>
          </div>
          <div className="stat-card resolved">
            <div className="stat-value">{stats.resolved || 0}</div>
            <div className="stat-label">Resolved</div>
          </div>
          {stats.urgent > 0 && (
            <div className="stat-card urgent">
              <div className="stat-value">{stats.urgent || 0}</div>
              <div className="stat-label">Urgent</div>
            </div>
          )}
        </div>
      )}

      <div className="dashboard-actions">
        <Link to="/complaints/new" className="btn btn-primary">
          Create New Complaint
        </Link>
        <Link to="/complaints" className="btn btn-secondary">
          View All Complaints
        </Link>
      </div>

      {recentComplaints.length > 0 && (
        <div className="card">
          <div className="card-header">Recent Complaints</div>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {recentComplaints.map((complaint) => (
                <tr key={complaint.id}>
                  <td>
                    <Link to={`/complaints/${complaint.id}`}>
                      {complaint.title}
                    </Link>
                  </td>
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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

