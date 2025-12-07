const recordUtils = require('./record');
const vaultEvents = require('../events');
const fs = require('fs');
const Record = require('./recordMongo');

let vault = [];
let idCounter = 1;

function backupVault() {
  if (!fs.existsSync('./backups')) fs.mkdirSync('./backups');

  const filename = `backups/backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
  fs.writeFileSync(filename, JSON.stringify(vault, null, 2));
  console.log(`Backup created: ${filename}`);
}

async function addRecord({ name, value }) {
  const now = new Date().toISOString();
  recordUtils.validateRecord({ name, value });

  const newRecord = {
    id: recordUtils.generateId(),
    name,
    value,
    created: now,
    modified: now
  };

  await Record.create(newRecord);
  vaultEvents.emit('recordAdded', newRecord);

  vault.push(newRecord);
  backupVault();

  return newRecord;
}

async function listRecords() {
  return await Record.find().lean();
}

async function updateRecord(id, newName, newValue) {
  const updated = await Record.findOneAndUpdate(
    { id },
    {
      name: newName,
      value: newValue,
      modified: new Date().toISOString()
    },
    { new: true }
  ).lean();

  if (!updated) return null;

  vaultEvents.emit('recordUpdated', updated);
  return updated;
}

async function deleteRecord(id) {
  const deleted = await Record.findOneAndDelete({ id }).lean();

  if (!deleted) return null;

  vaultEvents.emit('recordDeleted', deleted);
  backupVault();

  return deleted;
}

module.exports = { addRecord, listRecords, updateRecord, deleteRecord };
