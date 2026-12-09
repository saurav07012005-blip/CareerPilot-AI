import PDFDocument from 'pdfkit';

function collectPdfBuffer(buildFn) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 45, size: 'A4', info: { Producer: 'CareerPilot AI' } });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    buildFn(doc);
    doc.end();
  });
}

export async function generateAnalysisReportPdf(analysis) {
  return collectPdfBuffer((doc) => {
    const resumeTitle = analysis.resumeId?.title || 'Resume';

    doc.fontSize(20).fillColor('#1E293B').text('CareerPilot AI — Resume Analysis Report', { align: 'left' });
    doc.moveDown(0.3);
    doc.fontSize(10).fillColor('#64748B').text(`Resume: ${resumeTitle} | Target Role: ${analysis.targetRole || 'N/A'} | Rubric v${analysis.rubricVersion}`);
    doc.text(`Analyzed On: ${new Date(analysis.createdAt).toUTCString()}`);
    doc.moveDown(0.8);

    // Score banner
    doc.fontSize(14).fillColor('#0F172A').text(`${analysis.scoreLabel}: ${analysis.score} / 100`);
    doc.fontSize(9).fillColor('#475569').text(analysis.disclaimer);
    doc.fontSize(9).text(`AI Assessment Status: ${analysis.aiAssessmentStatus.toUpperCase()} (${analysis.providerMeta?.provider || 'deterministic'})`);
    doc.moveDown(0.8);

    // Breakdown table
    doc.fontSize(12).fillColor('#1E293B').text('Criterion-Level Scoring Breakdown', { underline: true });
    doc.moveDown(0.4);
    for (const item of analysis.scoringBreakdown || []) {
      doc.fontSize(10).fillColor('#0F172A').text(`${item.name}: ${item.score} / ${item.maxScore}${item.applicable ? '' : ' (Fresher Fairness Applied)'}`);
      doc.fontSize(9).fillColor('#475569').text(`  ${item.rationale}`);
      doc.moveDown(0.2);
    }

    const writeListSection = (title, items) => {
      if (!Array.isArray(items) || items.length === 0) return;
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#1E293B').text(title, { underline: true });
      doc.moveDown(0.2);
      for (const entry of items) {
        doc.fontSize(9.5).fillColor('#334155').text(`• ${entry}`);
      }
    };

    writeListSection('Strengths', analysis.strengths);
    writeListSection('Weaknesses & Gaps', analysis.weaknesses);
    writeListSection('Missing Sections', analysis.missingSections);
    writeListSection('Suggested Missing Keywords', analysis.missingKeywords);
    writeListSection('Grammar & Formatting Advice', [
      ...(analysis.grammarSuggestions || []),
      ...(analysis.formattingSuggestions || [])
    ]);

    if (Array.isArray(analysis.recommendations) && analysis.recommendations.length > 0) {
      doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#1E293B').text('Actionable Recommendations', { underline: true });
      doc.moveDown(0.2);
      for (const rec of analysis.recommendations) {
        if (rec.status === 'dismissed') continue;
        const text = rec.editedText || rec.text;
        doc.fontSize(9.5).fillColor('#0F172A').text(`• [${rec.source.toUpperCase()}] ${text}`);
        if (rec.evidence) {
          doc.fontSize(8.5).fillColor('#64748B').text(`   Evidence: ${rec.evidence}`);
        }
      }
    }
  });
}

const TEMPLATE_ACCENTS = {
  'modern-professional': '#4F46E5',
  'classic-ats': '#111827',
  'software-developer': '#2563EB',
  'fresher-resume': '#0F766E',
  'minimal-professional': '#334155'
};

export async function generateResumeVersionPdf(version) {
  return collectPdfBuffer((doc) => {
    const content = version.structuredContent || {};
    const p = content.personalDetails || {};
    const accent = TEMPLATE_ACCENTS[version.template] || '#1E293B';

    doc.fontSize(20).fillColor(accent).text(p.fullName || version.title || 'Candidate Name', {
      align: version.template === 'classic-ats' ? 'center' : 'left'
    });
    const contacts = [p.email, p.phone, p.location, p.linkedin, p.github, p.portfolio].filter(Boolean);
    if (contacts.length > 0) {
      doc.fontSize(9.5).fillColor('#475569').text(contacts.join('  |  '), {
        align: version.template === 'classic-ats' ? 'center' : 'left'
      });
    }
    doc.moveDown(0.6);

    const drawHeading = (label) => {
      doc.moveDown(0.4);
      doc.fontSize(11.5).fillColor(accent).text(label.toUpperCase());
      doc.moveTo(doc.x, doc.y + 1).lineTo(550, doc.y + 1).strokeColor('#CBD5E1').stroke();
      doc.moveDown(0.3);
    };

    if (content.summary) {
      drawHeading('Professional Summary');
      doc.fontSize(10).fillColor('#1E293B').text(content.summary);
    }

    if (Array.isArray(content.education) && content.education.length > 0) {
      drawHeading('Education');
      for (const edu of content.education) {
        doc.fontSize(10).fillColor('#0F172A').text(`${edu.degree || ''} — ${edu.institution || ''}`);
        const meta = [edu.year, edu.gpa ? `CGPA/Score: ${edu.gpa}` : ''].filter(Boolean).join(' | ');
        if (meta) doc.fontSize(9).fillColor('#475569').text(meta);
        doc.moveDown(0.2);
      }
    }

    if (Array.isArray(content.skills) && content.skills.length > 0) {
      drawHeading('Technical Skills');
      doc.fontSize(10).fillColor('#1E293B').text(content.skills.join(', '));
    }

    if (Array.isArray(content.projects) && content.projects.length > 0) {
      drawHeading('Projects');
      for (const proj of content.projects) {
        doc.fontSize(10.5).fillColor('#0F172A').text(`${proj.title || 'Project'}${proj.techStack ? ` (${proj.techStack})` : ''}`);
        if (proj.description) doc.fontSize(9.5).fillColor('#334155').text(proj.description);
        if (proj.link) doc.fontSize(8.5).fillColor('#2563EB').text(proj.link);
        doc.moveDown(0.25);
      }
    }

    if (Array.isArray(content.internships) && content.internships.length > 0) {
      drawHeading('Internships');
      for (const item of content.internships) {
        doc.fontSize(10.5).fillColor('#0F172A').text(`${item.role || ''} — ${item.company || ''} ${item.duration ? `(${item.duration})` : ''}`);
        if (item.description) doc.fontSize(9.5).fillColor('#334155').text(item.description);
        doc.moveDown(0.2);
      }
    }

    if (Array.isArray(content.experience) && content.experience.length > 0) {
      drawHeading('Experience');
      for (const item of content.experience) {
        doc.fontSize(10.5).fillColor('#0F172A').text(`${item.role || ''} — ${item.company || ''} ${item.duration ? `(${item.duration})` : ''}`);
        if (item.description) doc.fontSize(9.5).fillColor('#334155').text(item.description);
        doc.moveDown(0.2);
      }
    }

    if (Array.isArray(content.certifications) && content.certifications.length > 0) {
      drawHeading('Certifications');
      for (const c of content.certifications) {
        const label = typeof c === 'string' ? c : `${c.name || ''}${c.issuer ? ` — ${c.issuer}` : ''}${c.year ? ` (${c.year})` : ''}`;
        doc.fontSize(9.5).fillColor('#1E293B').text(`• ${label}`);
      }
    }

    if (Array.isArray(content.achievements) && content.achievements.length > 0) {
      drawHeading('Achievements');
      for (const a of content.achievements) {
        doc.fontSize(9.5).fillColor('#1E293B').text(`• ${a}`);
      }
    }

    if (Array.isArray(content.positionsOfResponsibility) && content.positionsOfResponsibility.length > 0) {
      drawHeading('Positions of Responsibility');
      for (const pItem of content.positionsOfResponsibility) {
        doc.fontSize(9.5).fillColor('#1E293B').text(`• ${pItem}`);
      }
    }

    if (Array.isArray(content.activities) && content.activities.length > 0) {
      drawHeading('Extracurricular Activities');
      for (const act of content.activities) {
        doc.fontSize(9.5).fillColor('#1E293B').text(`• ${act}`);
      }
    }

    if (Array.isArray(content.languages) && content.languages.length > 0) {
      drawHeading('Languages');
      doc.fontSize(9.5).fillColor('#1E293B').text(content.languages.join(', '));
    }
  });
}
