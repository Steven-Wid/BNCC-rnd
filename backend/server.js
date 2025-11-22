const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Data file path
const dataFilePath = path.join(__dirname, 'data', 'feedback.json');

// Helper function to read data
const readData = () => {
  try {
    const data = fs.readFileSync(dataFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
};

// Helper function to write data
const writeData = (data) => {
  try {
    const dataDir = path.dirname(dataFilePath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error('Error writing data:', error);
    return false;
  }
};

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFilePath)) {
  writeData([]);
}

// Routes

// GET /api/feedback - Get all feedback
app.get('/api/feedback', (req, res) => {
  try {
    const feedbacks = readData();
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

// POST /api/feedback - Create new feedback
app.post('/api/feedback', (req, res) => {
  try {
    const { name, email, eventName, division, rating, comment, suggestion } = req.body;
    
    if (!name || !email || !eventName || !division || !rating) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const validDivisions = ['LnT', 'EEO', 'PR', 'HRD', 'RnD'];
    if (!validDivisions.includes(division)) {
      return res.status(400).json({ error: 'Invalid division' });
    }

    const feedbacks = readData();
    
    const newFeedback = {
      id: uuidv4(),
      name,
      email,
      eventName,
      division,
      rating: parseInt(rating),
      comment: comment || '',
      suggestion: suggestion || '',
      createdAt: new Date().toISOString(),
      status: 'open'
    };

    feedbacks.push(newFeedback);
    
    if (writeData(feedbacks)) {
      res.status(201).json(newFeedback);
    } else {
      res.status(500).json({ error: 'Failed to save feedback' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to create feedback' });
  }
});

// PUT /api/feedback/:id - Update feedback
app.put('/api/feedback/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const feedbacks = readData();
    const feedbackIndex = feedbacks.findIndex(f => f.id === id);

    if (feedbackIndex === -1) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    if (updates.rating && (updates.rating < 1 || updates.rating > 5)) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    if (updates.division) {
      const validDivisions = ['LnT', 'EEO', 'PR', 'HRD', 'RnD'];
      if (!validDivisions.includes(updates.division)) {
        return res.status(400).json({ error: 'Invalid division' });
      }
    }

    if (updates.status) {
      const validStatuses = ['open', 'in-review', 'resolved'];
      if (!validStatuses.includes(updates.status)) {
        return res.status(400).json({ error: 'Invalid status' });
      }
    }

    feedbacks[feedbackIndex] = {
      ...feedbacks[feedbackIndex],
      ...updates
    };

    if (writeData(feedbacks)) {
      res.json(feedbacks[feedbackIndex]);
    } else {
      res.status(500).json({ error: 'Failed to update feedback' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to update feedback' });
  }
});

// DELETE /api/feedback/:id - Delete feedback
app.delete('/api/feedback/:id', (req, res) => {
  try {
    const { id } = req.params;

    const feedbacks = readData();
    const filteredFeedbacks = feedbacks.filter(f => f.id !== id);

    if (filteredFeedbacks.length === feedbacks.length) {
      return res.status(404).json({ error: 'Feedback not found' });
    }

    if (writeData(filteredFeedbacks)) {
      res.json({ message: 'Feedback deleted successfully' });
    } else {
      res.status(500).json({ error: 'Failed to delete feedback' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});