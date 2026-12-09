import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import PDFDocument from 'pdfkit';
import { createApp } from '../src/app.js';
import { seedCoreData } from '../src/seeds/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const TEST_UPLOAD_DIR = path.join(__dirname, '.tmp-uploads');

let mongoServer;

export async function setupTestDb() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-key-at-least-32-chars-long';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-at-least-32-chars-long';
  process.env.UPLOAD_DIR = TEST_UPLOAD_DIR;
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  await seedCoreData({ quiet: true });
  return createApp();
}

export async function teardownTestDb() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
  await fs.rm(TEST_UPLOAD_DIR, { recursive: true, force: true }).catch(() => {});
}

export function createSampleResumePdfBuffer(textLines) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    doc.fontSize(12);
    for (const line of textLines) {
      doc.text(line);
    }
    doc.end();
  });
}
