import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const XLSX = require('xlsx');
const fs = require('fs');

// 1. Load the file
const workbook = XLSX.readFile('./intern_assignment_support_pack_dev_only_v3.xlsx');

// 2. Define the sheets we need
const sheetsToExport = [
  'Dim_Developers',
  'Fact_Jira_Issues',
  'Fact_Pull_Requests',
  'Fact_CI_Deployments',
  'Fact_Bug_Reports'
];

const db = {};

// 3. Convert each sheet to JSON
sheetsToExport.forEach(name => {
  const sheet = workbook.Sheets[name];
  if (sheet) {
    db[name] = XLSX.utils.sheet_to_json(sheet);
    console.log(`Successfully processed: ${name}`);
  } else {
    console.error(`Missing sheet: ${name}`);
  }
});

// 4. Save to db.json
fs.writeFileSync('./db.json', JSON.stringify(db, null, 2));
console.log('✅ Success! db.json has been created.');