import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function initializeDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true
  });

  try {
    console.log('Starting database initialization...');
    
    // Create database if it doesn't exist
    await connection.query(`
      CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'agricultural_management'}
      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);

    // Use the database
    await connection.query(`USE ${process.env.DB_NAME || 'agricultural_management'}`);
    
    console.log('Database created or selected successfully.');

    // Read and execute schema file
    const schemaPath = path.join(__dirname, '..', '..', 'database', 'init-db.sql');
    console.log(`Reading schema file from: ${schemaPath}`);
    
    const schemaSQL = await fs.readFile(schemaPath, 'utf8');
    
    // Split the SQL file by semicolons to execute each statement separately
    const statements = schemaSQL.split(';').filter(stmt => stmt.trim() !== '');
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i] + ';';
      try {
        await connection.query(statement);
        if (i % 10 === 0) {
          console.log(`Executed ${i + 1}/${statements.length} schema statements...`);
        }
      } catch (err) {
        console.error(`Error executing schema statement ${i + 1}:`, err.message);
        console.error('Statement:', statement.substring(0, 150) + '...');
      }
    }
    
    console.log('Schema created successfully.');

    // Read and execute sample data file
    const sampleDataPath = path.join(__dirname, '..', '..', 'database', 'sample-data.sql');
    console.log(`Reading sample data file from: ${sampleDataPath}`);
    
    const sampleDataSQL = await fs.readFile(sampleDataPath, 'utf8');
    
    // Split the SQL file by semicolons to execute each statement separately
    const dataStatements = sampleDataSQL.split(';').filter(stmt => stmt.trim() !== '');
    
    for (let i = 0; i < dataStatements.length; i++) {
      const statement = dataStatements[i] + ';';
      try {
        await connection.query(statement);
        if (i % 10 === 0) {
          console.log(`Executed ${i + 1}/${dataStatements.length} data statements...`);
        }
      } catch (err) {
        console.error(`Error executing data statement ${i + 1}:`, err.message);
        console.error('Statement:', statement.substring(0, 150) + '...');
      }
    }
    
    console.log('Sample data inserted successfully.');
    console.log('Database initialization completed successfully!');
    
  } catch (error) {
    console.error('Error initializing database:', error);
  } finally {
    await connection.end();
  }
}

initializeDatabase();