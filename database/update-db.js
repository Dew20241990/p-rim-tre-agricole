import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function updateDatabase() {
  try {
    console.log('بدء تحديث قاعدة البيانات...');
    
    // إنشاء اتصال بقاعدة البيانات
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || 'P@ssw0rd159753',
      multipleStatements: true
    });

    // التحقق من وجود قاعدة البيانات وإنشاؤها إذا لم تكن موجودة
    await connection.query(`
      CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'agricultural_management'}
      CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
    `);

    // استخدام قاعدة البيانات
    await connection.query(`USE ${process.env.DB_NAME || 'agricultural_management'}`);
    
    console.log('تم اختيار قاعدة البيانات بنجاح.');

    // قراءة وتنفيذ ملف هيكل قاعدة البيانات
    const initDbPath = path.join(__dirname, 'init-db.sql');
    console.log(`قراءة ملف هيكل قاعدة البيانات من: ${initDbPath}`);
    
    const initDbSQL = await fs.readFile(initDbPath, 'utf8');
    
    // تقسيم ملف SQL حسب الفاصلة المنقوطة لتنفيذ كل عبارة على حدة
    const initStatements = initDbSQL.split(';').filter(stmt => stmt.trim() !== '');
    
    for (let i = 0; i < initStatements.length; i++) {
      const statement = initStatements[i] + ';';
      try {
        await connection.query(statement);
        if (i % 10 === 0) {
          console.log(`تم تنفيذ ${i + 1}/${initStatements.length} من عبارات هيكل قاعدة البيانات...`);
        }
      } catch (err) {
        console.error(`خطأ في تنفيذ عبارة هيكل قاعدة البيانات ${i + 1}:`, err.message);
        console.error('العبارة:', statement.substring(0, 150) + '...');
      }
    }
    
    console.log('تم إنشاء هيكل قاعدة البيانات بنجاح.');

    // قراءة وتنفيذ ملف جدول المحيطات الفلاحية
    const areasTablePath = path.join(__dirname, 'agricultural_areas_table.sql');
    console.log(`قراءة ملف جدول المحيطات الفلاحية من: ${areasTablePath}`);
    
    const areasTableSQL = await fs.readFile(areasTablePath, 'utf8');
    
    // تقسيم ملف SQL حسب الفاصلة المنقوطة لتنفيذ كل عبارة على حدة
    const areasStatements = areasTableSQL.split(';').filter(stmt => stmt.trim() !== '');
    
    for (let i = 0; i < areasStatements.length; i++) {
      const statement = areasStatements[i] + ';';
      try {
        await connection.query(statement);
        if (i % 5 === 0) {
          console.log(`تم تنفيذ ${i + 1}/${areasStatements.length} من عبارات جدول المحيطات الفلاحية...`);
        }
      } catch (err) {
        console.error(`خطأ في تنفيذ عبارة جدول المحيطات الفلاحية ${i + 1}:`, err.message);
        console.error('العبارة:', statement.substring(0, 150) + '...');
      }
    }
    
    console.log('تم إنشاء جدول المحيطات الفلاحية بنجاح.');

    // قراءة وتنفيذ ملف البيانات التجريبية
    const sampleDataPath = path.join(__dirname, 'sample-data.sql');
    console.log(`قراءة ملف البيانات التجريبية من: ${sampleDataPath}`);
    
    const sampleDataSQL = await fs.readFile(sampleDataPath, 'utf8');
    
    // تقسيم ملف SQL حسب الفاصلة المنقوطة لتنفيذ كل عبارة على حدة
    const sampleStatements = sampleDataSQL.split(';').filter(stmt => stmt.trim() !== '');
    
    for (let i = 0; i < sampleStatements.length; i++) {
      const statement = sampleStatements[i] + ';';
      try {
        await connection.query(statement);
        if (i % 5 === 0) {
          console.log(`تم تنفيذ ${i + 1}/${sampleStatements.length} من عبارات البيانات التجريبية...`);
        }
      } catch (err) {
        console.error(`خطأ في تنفيذ عبارة البيانات التجريبية ${i + 1}:`, err.message);
        console.error('العبارة:', statement.substring(0, 150) + '...');
      }
    }
    
    console.log('تم إدراج البيانات التجريبية بنجاح.');
    console.log('تم تحديث قاعدة البيانات بنجاح!');
    
    // إغلاق الاتصال
    await connection.end();
    
  } catch (error) {
    console.error('خطأ في تحديث قاعدة البيانات:', error);
  }
}

updateDatabase();