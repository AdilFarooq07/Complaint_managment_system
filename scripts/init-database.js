const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../complaints.db');

console.log('Initializing database...');
console.log('Database path:', DB_PATH);

// Delete existing database if it exists (optional - comment out if you want to keep existing data)
// if (fs.existsSync(DB_PATH)) {
//   fs.unlinkSync(DB_PATH);
//   console.log('Existing database deleted');
// }

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  }
  console.log('Connected to SQLite database');
  initializeDatabase();
});

function initializeDatabase() {
  db.serialize(() => {
    console.log('Creating tables...');

    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user' CHECK(role IN ('admin', 'staff', 'user')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating users table:', err);
        process.exit(1);
      }
      console.log('✓ Users table created');
    });

    // Complaints table
    db.run(`CREATE TABLE IF NOT EXISTS complaints (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'resolved', 'closed')),
      priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high', 'urgent')),
      assigned_to INTEGER,
      resolution TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (assigned_to) REFERENCES users(id)
    )`, (err) => {
      if (err) {
        console.error('Error creating complaints table:', err);
        process.exit(1);
      }
      console.log('✓ Complaints table created');
    });

    // Create indexes
    db.run(`CREATE INDEX IF NOT EXISTS idx_complaints_user_id ON complaints(user_id)`, (err) => {
      if (err) {
        console.error('Error creating index:', err);
      } else {
        console.log('✓ Index on user_id created');
      }
    });

    db.run(`CREATE INDEX IF NOT EXISTS idx_complaints_status ON complaints(status)`, (err) => {
      if (err) {
        console.error('Error creating index:', err);
      } else {
        console.log('✓ Index on status created');
      }
    });

    // Create default admin user if no users exist
    db.get('SELECT COUNT(*) as count FROM users', async (err, row) => {
      if (err) {
        console.error('Error checking users:', err);
        process.exit(1);
      }

      if (row.count === 0) {
        console.log('Creating default admin user...');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        db.run(`INSERT INTO users (name, email, password, role) 
                VALUES (?, ?, ?, ?)`,
          ['Admin User', 'admin@example.com', hashedPassword, 'admin'],
          (err) => {
            if (err) {
              console.error('Error creating default admin:', err);
              process.exit(1);
            }
            console.log('✓ Default admin user created');
            console.log('  Email: admin@example.com');
            console.log('  Password: admin123');
            finish();
          }
        );
      } else {
        console.log(`Database already has ${row.count} user(s)`);
        finish();
      }
    });
  });
}

function finish() {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
      process.exit(1);
    }
    console.log('\n✓ Database initialization completed successfully!');
    console.log(`Database file: ${DB_PATH}`);
    process.exit(0);
  });
}

