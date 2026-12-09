import fs from 'node:fs/promises';
import path from 'node:path';
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { verifyFileMagicBytes } from '../middleware/upload.js';
import { sha256Buffer } from '../utils/crypto.js';
import { Errors } from '../utils/AppError.js';

async function extractPdfTextWithPdfJs(buffer) {
  const uint8 = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data: uint8, verbosity: 0 });
  const pdfDoc = await loadingTask.promise;
  const pageTexts = [];
  for (let p = 1; p <= pdfDoc.numPages; p++) {
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();
    const strings = content.items.map((item) => item.str || '').filter(Boolean);
    pageTexts.push(strings.join(' '));
  }
  return {
    text: pageTexts.join('\n'),
    numpages: pdfDoc.numPages || 1
  };
}

export async function extractResumeFile(file) {
  if (!file) {
    throw Errors.badRequest('Resume file is required (PDF or DOCX).');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  const filePath = file.path;

  let buffer;
  try {
    buffer = await fs.readFile(filePath);
  } catch {
    throw Errors.badRequest('Uploaded file could not be read from temporary storage.');
  }

  if (!verifyFileMagicBytes(buffer, ext)) {
    await fs.unlink(filePath).catch(() => {});
    throw Errors.badRequest(
      `File signature verification failed. The uploaded file does not appear to be a valid ${ext.toUpperCase()} document.`
    );
  }

  const sha256 = sha256Buffer(buffer);
  let extractedText = '';
  let pageCountEstimate = 1;
  const warnings = [];
  let extractionStatus = 'success';

  try {
    if (ext === '.pdf') {
      const parsed = await extractPdfTextWithPdfJs(buffer);
      extractedText = (parsed.text || '').trim();
      pageCountEstimate = parsed.numpages || 1;
      if (pageCountEstimate > 5) {
        warnings.push(`Resume has ${pageCountEstimate} pages; 1-2 pages are typically preferred for campus placements.`);
      }
    } else if (ext === '.docx') {
      const parsed = await mammoth.extractRawText({ buffer });
      extractedText = (parsed.value || '').trim();
      if (Array.isArray(parsed.messages) && parsed.messages.length > 0) {
        warnings.push('Some complex DOCX formatting elements were simplified during text extraction.');
      }
    }
  } catch (err) {
    await fs.unlink(filePath).catch(() => {});
    throw Errors.badRequest(`Could not parse ${ext.toUpperCase()} file. The document may be corrupted or encrypted.`);
  }

  const cleanedText = extractedText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const alphanumericCount = (cleanedText.match(/[A-Za-z0-9]/g) || []).length;
  const wordCount = cleanedText ? cleanedText.split(/\s+/).filter(Boolean).length : 0;

  if (alphanumericCount < 40) {
    extractionStatus = 'failed';
    warnings.push(
      'Very little readable text was detected. This PDF may be scanned/image-only or password-protected. Please upload a text-based PDF or DOCX.'
    );
  } else if (wordCount < 60) {
    extractionStatus = 'partial';
    warnings.push('Extracted text is unusually short (< 60 words). Ensure all resume sections use selectable text.');
  }

  return {
    extractedText: cleanedText,
    wordCount,
    pageCountEstimate,
    extractionStatus,
    extractionWarnings: warnings,
    fileMeta: {
      originalName: file.originalname,
      storedName: path.basename(filePath),
      mimeType: file.mimetype,
      sizeBytes: file.size,
      sha256,
      extension: ext
    }
  };
}

export async function extractJobDescriptionFile(file) {
  if (!file) throw Errors.badRequest('Job description file is required.');
  const ext = path.extname(file.originalname || '').toLowerCase();
  const buffer = await fs.readFile(file.path);
  try {
    if (!verifyFileMagicBytes(buffer, ext)) {
      throw Errors.badRequest(`File signature does not match ${ext.toUpperCase()}.`);
    }
    let text = '';
    if (ext === '.pdf') {
      const parsed = await extractPdfTextWithPdfJs(buffer);
      text = parsed.text || '';
    } else if (ext === '.docx') {
      const parsed = await mammoth.extractRawText({ buffer });
      text = parsed.value || '';
    } else {
      throw Errors.badRequest('Only PDF and DOCX job description files are supported.');
    }
    const cleaned = text.replace(/\r\n/g, '\n').trim();
    if (cleaned.length < 30) {
      throw Errors.badRequest('Could not extract readable job description text from the uploaded file.');
    }
    return cleaned;
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
}

export function structuredResumeToPlainText(content = {}) {
  const lines = [];
  const p = content.personalDetails || {};
  if (p.fullName) lines.push(p.fullName);
  const contactParts = [p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio].filter(Boolean);
  if (contactParts.length) lines.push(contactParts.join(' | '));
  if (content.summary) {
    lines.push('\nSUMMARY');
    lines.push(content.summary);
  }
  if (Array.isArray(content.education) && content.education.length) {
    lines.push('\nEDUCATION');
    for (const edu of content.education) {
      lines.push(
        [edu.degree, edu.institution, edu.year, edu.gpa ? `CGPA: ${edu.gpa}` : ''].filter(Boolean).join(' - ')
      );
    }
  }
  if (Array.isArray(content.skills) && content.skills.length) {
    lines.push('\nSKILLS');
    lines.push(content.skills.join(', '));
  }
  if (Array.isArray(content.projects) && content.projects.length) {
    lines.push('\nPROJECTS');
    for (const proj of content.projects) {
      lines.push(`${proj.title || 'Project'} ${proj.techStack ? `(${proj.techStack})` : ''}`);
      if (proj.description) lines.push(proj.description);
    }
  }
  if (Array.isArray(content.internships) && content.internships.length) {
    lines.push('\nINTERNSHIPS');
    for (const intern of content.internships) {
      lines.push(`${intern.role || 'Intern'} at ${intern.company || ''} (${intern.duration || ''})`);
      if (intern.description) lines.push(intern.description);
    }
  }
  if (Array.isArray(content.experience) && content.experience.length) {
    lines.push('\nEXPERIENCE');
    for (const exp of content.experience) {
      lines.push(`${exp.role || 'Role'} at ${exp.company || ''} (${exp.duration || ''})`);
      if (exp.description) lines.push(exp.description);
    }
  }
  if (Array.isArray(content.certifications) && content.certifications.length) {
    lines.push('\nCERTIFICATIONS');
    for (const c of content.certifications) {
      lines.push(typeof c === 'string' ? c : `${c.name || ''} ${c.issuer ? `- ${c.issuer}` : ''}`);
    }
  }
  if (Array.isArray(content.achievements) && content.achievements.length) {
    lines.push('\nACHIEVEMENTS');
    for (const a of content.achievements) lines.push(`- ${a}`);
  }
  return lines.join('\n').trim();
}
