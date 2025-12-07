const readline = require('readline');
const db = require('./db');
require('./events/logger');
const fs = require('fs');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(query) {
  return new Promise(resolve => rl.question(query, answer => resolve(answer)));
}

async function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Exit
6. Search Records
7. Sort Records
8. Export Data
9. View Vault Statistics
=====================
  `);

  try {
    const ans = await askQuestion('Choose option: ');

    switch (ans.trim()) {
      case '1': {
        const name = await askQuestion('Enter name: ');
        const value = await askQuestion('Enter value: ');
        await db.addRecord({ name, value });
        console.log('✅ Record added successfully!');
        break;
      }

      case '2': {
        const records = await db.listRecords();
        if (!records || records.length === 0) console.log('No records found.');
        else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        break;
      }

      case '3': {
        const id = await askQuestion('Enter record ID to update: ');
        const name = await askQuestion('New name: ');
        const value = await askQuestion('New value: ');
        const updated = await db.updateRecord(Number(id), name, value);
        console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
        break;
      }

      case '4': {
        const id = await askQuestion('Enter record ID to delete: ');
        const deleted = await db.deleteRecord(Number(id));
        console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
        break;
      }

      case '5':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        const mongoose = require('./db/mongo');
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
        process.exit(0);

      case '6': {
        const keyword = await askQuestion('Enter search keyword: ');
        const records = await db.listRecords();
        const results = (records || []).filter(r =>
          (r.name && r.name.toLowerCase().includes(keyword.toLowerCase())) ||
          r.id.toString() === keyword
        );
        if (results.length === 0) console.log('No records found.');
        else {
          console.log(`Found ${results.length} matching records:`);
          results.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        }
        break;
      }

      case '7': {
        const field = await askQuestion('Sort by Name or Value? (name/value): ');
        const order = await askQuestion('Order? Ascending or Descending (asc/desc): ');
        const multiplier = order.toLowerCase() === 'asc' ? 1 : -1;
        const records = await db.listRecords();
        const sorted = [...(records || [])].sort((a, b) => {
          if (field.toLowerCase() === 'name') return a.name.localeCompare(b.name) * multiplier;
          if (field.toLowerCase() === 'value') return a.value.localeCompare(b.value) * multiplier;
          return 0;
        });
        console.log('Sorted Records:');
        sorted.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        break;
      }

      case '8': {
        const allRecords = await db.listRecords();
        const now = new Date();
        const fileName = 'export.txt';
        let content = `Vault Export - ${now.toLocaleString()}\nFile: ${fileName}\nTotal Records: ${allRecords.length}\n\n`;

        allRecords.forEach((r, i) => {
          content += `${i + 1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}\n`;
        });

        fs.writeFileSync(fileName, content);
        console.log(`✅ Data exported successfully to ${fileName}.`);
        break;
      }

      case '9': {
        const records = await db.listRecords();
        if (!records || records.length === 0) {
          console.log('No records to analyze.');
          break;
        }

        const safeTs = s => {
          const t = new Date(s).getTime();
          return Number.isNaN(t) ? NaN : t;
        };

        const createdTimestamps = records
          .map(r => safeTs(r.created))
          .filter(ts => !Number.isNaN(ts));

        const modifiedTimestamps = records
          .map(r => safeTs(r.modified))
          .filter(ts => !Number.isNaN(ts));

        const total = records.length;
        const lastModified = modifiedTimestamps.length ? new Date(Math.max(...modifiedTimestamps)) : null;
        const earliest = createdTimestamps.length ? new Date(Math.min(...createdTimestamps)) : null;
        const latest = createdTimestamps.length ? new Date(Math.max(...createdTimestamps)) : null;

        const longestName = records.reduce((a, b) => {
          if (!a || !a.name) return b;
          if (!b || !b.name) return a;
          return a.name.length > b.name.length ? a : b;
        }, { name: '' });

        console.log('Vault Statistics:\n--------------------------');
        console.log(`Total Records: ${total}`);
        console.log(`Last Modified: ${lastModified ? lastModified.toLocaleString() : 'N/A'}`);
        console.log(`Longest Name: ${longestName.name} (${longestName.name.length} characters)`);
        console.log(`Earliest Record: ${earliest ? earliest.toLocaleDateString() : 'N/A'}`);
        console.log(`Latest Record: ${latest ? latest.toLocaleDateString() : 'N/A'}`);
        break;
      }

      default:
        console.log('Invalid option.');
    }
  } catch (err) {
    console.error('An error occurred:', err);
  }

  menu();
}

menu();
