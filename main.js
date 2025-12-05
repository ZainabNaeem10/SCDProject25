const readline = require('readline');
const db = require('./db');

require('./events/logger'); // Initialize event logger
const fs = require('fs');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function menu() {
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

  rl.question('Choose option: ', ans => {
    switch (ans.trim()) {
      case '1':
        rl.question('Enter name: ', name => {
          rl.question('Enter value: ', value => {
            db.addRecord({ name, value });
            console.log('✅ Record added successfully!');
            menu();
          });
        });
        break;

      case '2':
        const records = db.listRecords();
        if (records.length === 0) console.log('No records found.');
        else records.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        menu();
        break;

      case '3':
        rl.question('Enter record ID to update: ', id => {
          rl.question('New name: ', name => {
            rl.question('New value: ', value => {
              const updated = db.updateRecord(Number(id), name, value);
              console.log(updated ? '✅ Record updated!' : '❌ Record not found.');
              menu();
            });
          });
        });
        break;

      case '4':
        rl.question('Enter record ID to delete: ', id => {
          const deleted = db.deleteRecord(Number(id));
          console.log(deleted ? '🗑️ Record deleted!' : '❌ Record not found.');
          menu();
        });
        break;

      case '5':
        console.log('👋 Exiting NodeVault...');
        rl.close();
        break;

      case '6':
        rl.question('Enter search keyword: ', keyword => {
        const results = db.listRecords().filter(r =>
        r.name.toLowerCase().includes(keyword.toLowerCase()) ||
        r.id.toString() === keyword
        );

        if(results.length === 0) console.log('No records found.');
        else {
        console.log(`Found ${results.length} matching records:`);
        results.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        }
         menu();
        });
        break;
        
      case '7':
       rl.question('Sort by Name or Value? (name/value): ', field => {
       rl.question('Order? Ascending or Descending (asc/desc): ', order => {
       const multiplier = order.toLowerCase() === 'asc' ? 1 : -1;
       const sorted = [...db.listRecords()].sort((a,b) => {
        if(field.toLowerCase() === 'name') return a.name.localeCompare(b.name) * multiplier;
        if(field.toLowerCase() === 'value') return a.value.localeCompare(b.value) * multiplier;
        return 0;
      });

        console.log('Sorted Records:');
        sorted.forEach(r => console.log(`ID: ${r.id} | Name: ${r.name} | Value: ${r.value}`));
        menu();
       });
     });
     break;


     case '8':
      const allRecords = db.listRecords();
      const now = new Date();
      const fileName = 'export.txt';

      let content = `Vault Export - ${now.toLocaleString()}\nFile: ${fileName}\nTotal Records: ${allRecords.length}\n\n`;

      allRecords.forEach((r, i) => {
      content += `${i+1}. ID: ${r.id} | Name: ${r.name} | Value: ${r.value}\n`;
     });

      fs.writeFileSync(fileName, content);
      console.log(`✅ Data exported successfully to ${fileName}.`);
      menu();
      break;

case '9': {
  const records = db.listRecords();
  if (!records || records.length === 0) {
    console.log('No records to analyze.');
    menu();
    break;
  }

  const safeTs = s => {
    try {
      return new Date(s).getTime();
    } catch {
      return NaN;
    }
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

  const longestName = records.reduce((a, b) => (a.name && b.name && a.name.length > b.name.length ? a : b), { name: '' });

  console.log('Vault Statistics:\n--------------------------');
  console.log(`Total Records: ${total}`);
  console.log(`Last Modified: ${lastModified ? lastModified.toLocaleString() : 'N/A'}`);
  console.log(`Longest Name: ${longestName.name} (${longestName.name.length} characters)`);
  console.log(`Earliest Record: ${earliest ? earliest.toLocaleDateString() : 'N/A'}`);
  console.log(`Latest Record: ${latest ? latest.toLocaleDateString() : 'N/A'}`);

  menu();
  break;
}


     default:
        console.log('Invalid option.');
        menu();
    }
  });
}

menu();
