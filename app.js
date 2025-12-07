const express = require('express');
const bodyParser = require('body-parser');
const db = require('./db');
require('./events/logger'); // Initialize logger

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());

// --- CRUD Routes ---

// Get all records
app.get('/records', async (req, res) => {
  try {
    const records = await db.listRecords();
    res.json(records || []);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Get record by ID
app.get('/records/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const records = await db.listRecords();
    const record = (records || []).find(r => r.id === id);
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Add new record
app.post('/records', async (req, res) => {
  try {
    const { name, value } = req.body;
    if (!name || !value) return res.status(400).json({ error: 'Name and value required' });
    const newRecord = await db.addRecord({ name, value });
    res.status(201).json(newRecord);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Update record
app.put('/records/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, value } = req.body;
    const updated = await db.updateRecord(id, name, value);
    if (!updated) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Delete record
app.delete('/records/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const deleted = await db.deleteRecord(id);
    if (!deleted) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Search records
app.get('/records/search/:keyword', async (req, res) => {
  try {
    const keyword = req.params.keyword.toLowerCase();
    const records = await db.listRecords();
    const results = (records || []).filter(r =>
      (r.name && r.name.toLowerCase().includes(keyword)) || r.id.toString() === keyword
    );
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Sort records
app.get('/records/sort/:field/:order', async (req, res) => {
  try {
    const { field, order } = req.params;
    const multiplier = order.toLowerCase() === 'asc' ? 1 : -1;
    const records = await db.listRecords();
    const sorted = [...(records || [])].sort((a, b) => {
      if (field.toLowerCase() === 'name') return a.name.localeCompare(b.name) * multiplier;
      if (field.toLowerCase() === 'value') return a.value.localeCompare(b.value) * multiplier;
      return 0;
    });
    res.json(sorted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Vault statistics
app.get('/stats', async (req, res) => {
  try {
    const records = await db.listRecords();
    if (!records || records.length === 0) return res.json({ message: 'No records to analyze' });

    const safeTs = s => { const t = new Date(s).getTime(); return Number.isNaN(t) ? NaN : t; };

    const createdTimestamps = records.map(r => safeTs(r.created)).filter(ts => !Number.isNaN(ts));
    const modifiedTimestamps = records.map(r => safeTs(r.modified)).filter(ts => !Number.isNaN(ts));

    const total = records.length;
    const lastModified = modifiedTimestamps.length ? new Date(Math.max(...modifiedTimestamps)) : null;
    const earliest = createdTimestamps.length ? new Date(Math.min(...createdTimestamps)) : null;
    const latest = createdTimestamps.length ? new Date(Math.max(...createdTimestamps)) : null;
    const longestName = records.reduce((a, b) => (a.name.length > b.name.length ? a : b), { name: '' });

    res.json({
      totalRecords: total,
      lastModified: lastModified ? lastModified.toLocaleString() : 'N/A',
      earliestRecord: earliest ? earliest.toLocaleDateString() : 'N/A',
      latestRecord: latest ? latest.toLocaleDateString() : 'N/A',
      longestName: longestName.name,
      longestNameLength: longestName.name.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`NodeVault backend running on port ${PORT}`);
});
