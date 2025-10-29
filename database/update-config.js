import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function updateConfig() {
  try {
    // Path to the .env file
    const envPath = path.join(__dirname, '..', '.env');
    
    // Read the current .env file
    let envContent;
    try {
      envContent = await fs.readFile(envPath, 'utf8');
    } catch (err) {
      // If file doesn't exist, create a new one
      envContent = '';
    }
    
    // Parse the current .env content
    const envVars = {};
    envContent.split('\n').forEach(line => {
      const match = line.match(/^([^=]+)=(.*)$/);
      if (match) {
        envVars[match[1].trim()] = match[2].trim();
      }
    });
    
    // Update database configuration
    envVars['DB_HOST'] = 'localhost';
    envVars['DB_USER'] = 'root';
    envVars['DB_PASSWORD'] = '';
    envVars['DB_NAME'] = 'agricultural_management';
    
    // Convert back to string
    const newEnvContent = Object.entries(envVars)
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');
    
    // Write back to .env file
    await fs.writeFile(envPath, newEnvContent);
    
    console.log('Database configuration updated successfully in .env file');
  } catch (error) {
    console.error('Error updating database configuration:', error);
  }
}

updateConfig();