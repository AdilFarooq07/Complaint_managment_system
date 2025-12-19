const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, '../complaints.db');
const fs = require('fs');

if (!fs.existsSync(DB_PATH)) {
  console.error('Database file not found:', DB_PATH);
  console.log('Run "npm run init-db" to create the database first.');
  process.exit(1);
}

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
  console.log('Connected to database:', DB_PATH);
  console.log('\n=== DATABASE STRUCTURE ===\n');
  viewDatabase();
});

function viewDatabase() {
  // Get table info
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
    if (err) {
      console.error('Error fetching tables:', err);
      process.exit(1);
    }

    tables.forEach((table, index) => {
      console.log(`\n${index + 1}. Table: ${table.name}`);
      db.all(`PRAGMA table_info(${table.name})`, (err, columns) => {
        if (err) {
          console.error('Error fetching table info:', err);
          return;
        }
        console.log('   Columns:');
        columns.forEach(col => {
          console.log(`     - ${col.name} (${col.type})${col.notnull ? ' NOT NULL' : ''}${col.pk ? ' PRIMARY KEY' : ''}`);
        });
      });
    });

    // Get user count
    setTimeout(() => {
      db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
        if (!err) {
          console.log(`\n=== STATISTICS ===`);
          console.log(`Total Users: ${row.count}`);
        }
        db.get('SELECT COUNT(*) as count FROM complaints', (err, row) => {
          if (!err) {
            console.log(`Total Complaints: ${row.count}`);
          }
          db.close();
          console.log('\n✓ Database view completed');
        });
      });
    }, 500);
  });
}

