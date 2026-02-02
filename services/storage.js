const fs = require('fs').promises;
const path = require('path');

const CLIENTS_FILE = path.join(__dirname, '..', 'data', 'clients.json');
const DRAFTS_FILE = path.join(__dirname, '..', 'data', 'drafts.json');

async function ensureDataFile(filePath) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, '[]', 'utf8');
  }
}

// Client functions
async function getAllClients() {
  await ensureDataFile(CLIENTS_FILE);
  const data = await fs.readFile(CLIENTS_FILE, 'utf8');
  return JSON.parse(data);
}

async function saveClient(clientData) {
  const clients = await getAllClients();

  // Check if client exists, update or add
  const existingIndex = clients.findIndex(c =>
    c.name.toLowerCase() === clientData.clientName.toLowerCase()
  );

  const clientRecord = {
    id: existingIndex >= 0 ? clients[existingIndex].id : `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    name: clientData.clientName,
    industry: clientData.industry,
    lastUpdated: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    clients[existingIndex] = { ...clients[existingIndex], ...clientRecord };
  } else {
    clients.unshift(clientRecord);
  }

  await fs.writeFile(CLIENTS_FILE, JSON.stringify(clients, null, 2), 'utf8');
  return clientRecord;
}

// Draft functions
async function getAllDrafts() {
  await ensureDataFile(DRAFTS_FILE);
  const data = await fs.readFile(DRAFTS_FILE, 'utf8');
  return JSON.parse(data);
}

async function getDraftById(id) {
  const drafts = await getAllDrafts();
  return drafts.find(d => d.id === id);
}

async function saveDraft(clientData, emails) {
  const drafts = await getAllDrafts();

  const newDraft = {
    id: `draft_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date().toISOString(),
    clientName: clientData.clientName,
    industry: clientData.industry,
    previousInteraction: clientData.previousInteraction,
    daysAgo: clientData.daysAgo,
    behavior: clientData.behavior,
    goal: clientData.goal,
    emails: {
      gentle: { text: emails.gentle, sent: false, replied: false },
      valueFirst: { text: emails.valueFirst, sent: false, replied: false },
      direct: { text: emails.direct, sent: false, replied: false }
    }
  };

  drafts.unshift(newDraft);
  await fs.writeFile(DRAFTS_FILE, JSON.stringify(drafts, null, 2), 'utf8');

  // Also save/update client
  await saveClient(clientData);

  return newDraft;
}

async function updateDraftStatus(draftId, emailType, updates) {
  const drafts = await getAllDrafts();
  const draft = drafts.find(d => d.id === draftId);

  if (!draft || !draft.emails[emailType]) {
    throw new Error('Draft or email type not found');
  }

  draft.emails[emailType] = {
    ...draft.emails[emailType],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  await fs.writeFile(DRAFTS_FILE, JSON.stringify(drafts, null, 2), 'utf8');
  return draft;
}

async function deleteDraft(id) {
  const drafts = await getAllDrafts();
  const filtered = drafts.filter(d => d.id !== id);
  await fs.writeFile(DRAFTS_FILE, JSON.stringify(filtered, null, 2), 'utf8');
  return true;
}

async function getStats() {
  const drafts = await getAllDrafts();

  let totalDrafts = drafts.length;
  let totalSent = 0;
  let totalReplied = 0;
  let approachStats = {
    gentle: { sent: 0, replied: 0 },
    valueFirst: { sent: 0, replied: 0 },
    direct: { sent: 0, replied: 0 }
  };
  let industryStats = {};

  drafts.forEach(d => {
    const industry = d.industry || 'Unknown';
    if (!industryStats[industry]) {
      industryStats[industry] = { total: 0, sent: 0, replied: 0 };
    }
    industryStats[industry].total++;

    ['gentle', 'valueFirst', 'direct'].forEach(type => {
      if (d.emails[type]) {
        if (d.emails[type].sent) {
          totalSent++;
          approachStats[type].sent++;
          industryStats[industry].sent++;
        }
        if (d.emails[type].replied) {
          totalReplied++;
          approachStats[type].replied++;
          industryStats[industry].replied++;
        }
      }
    });
  });

  return {
    totalDrafts,
    totalSent,
    totalReplied,
    responseRate: totalSent > 0 ? Math.round((totalReplied / totalSent) * 100) : 0,
    approachStats,
    industryStats
  };
}

module.exports = {
  getAllClients,
  saveClient,
  getAllDrafts,
  getDraftById,
  saveDraft,
  updateDraftStatus,
  deleteDraft,
  getStats
};
