const express = require('express');
const router = express.Router();
const { generateEmailDrafts } = require('../services/claude');
const {
  getAllDrafts,
  getDraftById,
  saveDraft,
  updateDraftStatus,
  deleteDraft,
  getStats,
  getAllClients
} = require('../services/storage');

// Generate and save email drafts
router.post('/generate', async (req, res) => {
  try {
    const { clientName, industry, previousInteraction, daysAgo, behavior, goal } = req.body;

    if (!clientName || !industry || !goal) {
      return res.status(400).json({
        success: false,
        error: 'Client name, industry, and goal are required'
      });
    }

    const clientData = {
      clientName,
      industry,
      previousInteraction: previousInteraction || 'No previous interaction details',
      daysAgo: daysAgo || '7',
      behavior: behavior || 'no response',
      goal
    };

    const emails = await generateEmailDrafts(clientData);
    const draft = await saveDraft(clientData, emails);

    res.json({ success: true, draft });
  } catch (error) {
    console.error('Generate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all drafts
router.get('/', async (req, res) => {
  try {
    const drafts = await getAllDrafts();
    res.json({ success: true, drafts });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await getStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all clients (for autocomplete)
router.get('/clients', async (req, res) => {
  try {
    const clients = await getAllClients();
    res.json({ success: true, clients });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single draft
router.get('/:id', async (req, res) => {
  try {
    const draft = await getDraftById(req.params.id);
    if (!draft) {
      return res.status(404).json({ success: false, error: 'Draft not found' });
    }
    res.json({ success: true, draft });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update draft status (sent/replied)
router.patch('/:id/:emailType', async (req, res) => {
  try {
    const { id, emailType } = req.params;
    const updates = req.body;

    if (!['gentle', 'valueFirst', 'direct'].includes(emailType)) {
      return res.status(400).json({ success: false, error: 'Invalid email type' });
    }

    const draft = await updateDraftStatus(id, emailType, updates);
    res.json({ success: true, draft });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete draft
router.delete('/:id', async (req, res) => {
  try {
    await deleteDraft(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
