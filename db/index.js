const fileDB = require('./file');
const recordUtils = require('./record');
const vaultEvents = require('../events');
const fs = require('fs');

let vault = [];
let idCounter = 1;

function backupVault() {
  if (!fs.existsSync('./backups')) fs.mkdirSync('./backups');

  const filename = `backups/backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  fs.writeFileSync(filename, JSON.stringify(vault, null, 2));
  console.log(`Backup created: ${filename}`);
}

function addRecord({ name, value }) {
  const now = new Date().toISOString();
  recordUtils.validateRecord({ name, value });
  const data = fileDB.readDB();
  const newRecord = { id: recordUtils.generateId(), name, value, created: now,
    modified: now };
  data.push(newRecord);
  fileDB.writeDB(data);
  vaultEvents.emit('recordAdded', newRecord);
  vault.push(newRecord);
  backupVault();
  return newRecord;
}

function listRecords() {
  return fileDB.readDB();
}

function updateRecord(id, newName, newValue) {
  const data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  record.name = newName;
  record.value = newValue;
  record.modified = new Date().toISOString();
  fileDB.writeDB(data);
  vaultEvents.emit('recordUpdated', record);
  return record;
}

function deleteRecord(id) {
  let data = fileDB.readDB();
  const record = data.find(r => r.id === id);
  if (!record) return null;
  data = data.filter(r => r.id !== id);
  fileDB.writeDB(data);
  vaultEvents.emit('recordDeleted', record);
  backupVault();
  return record;
}

module.exports = { addRecord, listRecords, updateRecord, deleteRecord };
