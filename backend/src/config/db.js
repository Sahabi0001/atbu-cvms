const mysql = require('mysql2/promise');
require('dotenv').config();

// Managed database providers (Aiven, PlanetScale, AWS RDS, etc.) require an
// encrypted connection. Set DB_SSL=true and either DB_CA_CERT (the
// certificate contents, e.g. pasted into a Render environment variable) or
// DB_CA_CERT_PATH (a file path) to enable it. Locally against a plain
// MySQL install, just leave DB_SSL unset.
function buildSslConfig() {
  if (process.env.DB_SSL !== 'true') return undefined;

  const fs = require('fs');
  let ca;
  if (process.env.DB_CA_CERT) {
    // Support the literal cert being pasted into an env var with \n escapes.
    ca = process.env.DB_CA_CERT.replace(/\\n/g, '\n');
  } else if (process.env.DB_CA_CERT_PATH) {
    ca = fs.readFileSync(process.env.DB_CA_CERT_PATH, 'utf8');
  }

  return ca ? { ca, rejectUnauthorized: true } : { rejectUnauthorized: true };
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'atbu_cvms',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true,
  ssl: buildSslConfig()
});

module.exports = pool;