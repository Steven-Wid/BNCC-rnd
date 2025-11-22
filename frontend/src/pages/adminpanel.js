import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [editingFeedback, setEditingFeedback] = useState(null);
  const [editForm, setEditForm] = useState({});

  const divisions = ['LnT', 'EEO', 'PR', 'HRD', 'RnD'];
  const statuses = ['open', 'in-review', 'resolved'];

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/feedback');
      setFeedbacks(response.data);
    } catch (error) {
      console.error('Error fetching feedbacks:', error);
      alert('Error loading feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this feedback?')) {
      try {
        await axios.delete(`http://localhost:5000/api/feedback/${id}`);
        setFeedbacks(feedbacks.filter(f => f.id !== id));
      } catch (error) {
        console.error('Error deleting feedback:', error);
        alert('Error deleting feedback');
      }
    }
  };

  const handleEdit = (feedback) => {
    setEditingFeedback(feedback);
    setEditForm({
      eventName: feedback.eventName,
      division: feedback.division,
      rating: feedback.rating,
      comment: feedback.comment,
      suggestion: feedback.suggestion,
      status: feedback.status
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `http://localhost:5000/api/feedback/${editingFeedback.id}`,
        editForm
      );
      
      setFeedbacks(feedbacks.map(f => 
        f.id === editingFeedback.id ? response.data : f
      ));
      setEditingFeedback(null);
    } catch (error) {
      console.error('Error updating feedback:', error);
      alert('Error updating feedback');
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    const matchesSearch = 
      feedback.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      feedback.eventName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter ? feedback.status === statusFilter : true;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'open': return 'status-open';
      case 'in-review': return 'status-in-review';
      case 'resolved': return 'status-resolved';
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p>Loading feedbacks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="admin-header">
        <h1>Feedback Admin Panel</h1>
        <button 
          className="btn btn-primary"
          onClick={fetchFeedbacks}
        >
          Refresh
        </button>
      </div>

      <div className="search-filter">
        <input
          type="text"
          placeholder="Search by name, email, or event..."
          className="form-input search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select
          className="form-select filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          {statuses.map(status => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="feedback-list">
        {filteredFeedbacks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <p>No feedback found.</p>
          </div>
        ) : (
          filteredFeedbacks.map(feedback => (
            <div key={feedback.id} className="feedback-card">
              <div className="feedback-header">
                <div className="feedback-meta">
                  <div className="feedback-name">{feedback.name}</div>
                  <div className="feedback-email">{feedback.email}</div>
                  <div className="feedback-event">{feedback.eventName}</div>
                </div>
                <div className="feedback-rating">
                  <span className="rating-display">★ {feedback.rating}/5</span>
                  <span className={`status-badge ${getStatusBadgeClass(feedback.status)}`}>
                    {feedback.status}
                  </span>
                </div>
              </div>

              <div className="feedback-content">
                <div><strong>Division:</strong> {feedback.division}</div>
                {feedback.comment && (
                  <div className="feedback-comment">
                    <strong>Comment:</strong> {feedback.comment}
                  </div>
                )}
                {feedback.suggestion && (
                  <div className="feedback-suggestion">
                    <strong>Suggestion:</strong> {feedback.suggestion}
                  </div>
                )}
                <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#666' }}>
                  Submitted: {new Date(feedback.createdAt).toLocaleString()}
                </div>
              </div>

              <div className="feedback-actions">
                <button 
                  className="btn btn-primary"
                  onClick={() => handleEdit(feedback)}
                >
                  Edit
                </button>
                <button 
                  className="btn btn-danger"
                  onClick={() => handleDelete(feedback.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {editingFeedback && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">Edit Feedback</h2>
              <button 
                className="close-button"
                onClick={() => setEditingFeedback(null)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="form-group">
                <label className="form-label">Event Name</label>
                <input
                  type="text"
                  name="eventName"
                  className="form-input"
                  value={editForm.eventName}
                  onChange={handleEditChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Division</label>
                <select
                  name="division"
                  className="form-select"
                  value={editForm.division}
                  onChange={handleEditChange}
                  required
                >
                  {divisions.map(div => (
                    <option key={div} value={div}>{div}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Rating</label>
                <select
                  name="rating"
                  className="form-select"
                  value={editForm.rating}
                  onChange={handleEditChange}
                  required
                >
                  {[1, 2, 3, 4, 5].map(rating => (
                    <option key={rating} value={rating}>{rating}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  name="status"
                  className="form-select"
                  value={editForm.status}
                  onChange={handleEditChange}
                  required
                >
                  {statuses.map(status => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Comment</label>
                <textarea
                  name="comment"
                  className="form-textarea"
                  value={editForm.comment}
                  onChange={handleEditChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Suggestion</label>
                <textarea
                  name="suggestion"
                  className="form-textarea"
                  value={editForm.suggestion}
                  onChange={handleEditChange}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-success">
                  Save Changes
                </button>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={() => setEditingFeedback(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;