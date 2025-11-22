import React, { useState } from 'react';
import axios from 'axios';

const FeedbackForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    eventName: '',
    division: '',
    rating: 0,
    comment: '',
    suggestion: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const divisions = ['LnT', 'EEO', 'PR', 'HRD', 'RnD'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (rating) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post('http://localhost:5000/api/feedback', formData);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        eventName: '',
        division: '',
        rating: 0,
        comment: '',
        suggestion: ''
      });
    } catch (error) {
      alert('Error submitting feedback. Please try again.');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="container">
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <h2 style={{ color: '#27ae60', marginBottom: '1rem' }}>Thank You!</h2>
          <p style={{ marginBottom: '2rem' }}>Your feedback has been submitted successfully.</p>
          <button 
            className="btn btn-primary"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Feedback
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container feedback-form">
      <h1 className="form-title">Event Feedback Form</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="name">Full Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            className="form-input"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            className="form-input"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="eventName">Event Name *</label>
          <input
            type="text"
            id="eventName"
            name="eventName"
            className="form-input"
            value={formData.eventName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="division">Division *</label>
          <select
            id="division"
            name="division"
            className="form-select"
            value={formData.division}
            onChange={handleChange}
            required
          >
            <option value="">Select Division</option>
            {divisions.map(div => (
              <option key={div} value={div}>{div}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Rating *</label>
          <div className="rating-stars">
            {[1, 2, 3, 4, 5].map(star => (
              <span
                key={star}
                className={`star ${star <= formData.rating ? 'active' : ''}`}
                onClick={() => handleRatingChange(star)}
                style={{ cursor: 'pointer' }}
              >
                ★
              </span>
            ))}
          </div>
          <input type="hidden" name="rating" value={formData.rating} required />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            name="comment"
            className="form-textarea"
            value={formData.comment}
            onChange={handleChange}
            placeholder="Share your thoughts about the event..."
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="suggestion">Suggestion</label>
          <textarea
            id="suggestion"
            name="suggestion"
            className="form-textarea"
            value={formData.suggestion}
            onChange={handleChange}
            placeholder="Any suggestions for improvement..."
          />
        </div>

        <button 
          type="submit" 
          className="btn btn-primary"
          disabled={loading}
          style={{ width: '100%' }}
        >
          {loading ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;