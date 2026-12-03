import Tesseract from 'tesseract.js';
import { generateHealthAssistantReply, analyzeMedicalReportText } from '../services/aiService.js';

export const chatAssistant = async (req, res) => {
  try {
    const { message, language = 'en', history = [] } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ message: 'Message is required.' });
    }
    const response = await generateHealthAssistantReply({ message, language, history });
    return res.json(response);
  } catch (err) {
    return res.status(500).json({ message: 'AI Assistant error', error: err.message });
  }
};

export const analyzeReport = async (req, res) => {
  try {
    let rawText = req.body.reportText || '';
    const reportType = req.body.reportType || 'Blood / Lab Report';
    const language = req.body.language || 'en';

    if (req.file) {
      const mime = req.file.mimetype || '';
      if (mime.startsWith('image/')) {
        try {
          const ocrResult = await Tesseract.recognize(req.file.path, 'eng');
          rawText = `${rawText}\n${ocrResult.data.text || ''}`.trim();
        } catch (ocrErr) {
          console.warn('[MEDORA OCR] OCR skipped:', ocrErr.message);
        }
      } else if (mime === 'text/plain' || req.file.originalname?.endsWith('.txt')) {
        const fs = await import('fs/promises');
        const content = await fs.readFile(req.file.path, 'utf-8');
        rawText = `${rawText}\n${content}`.trim();
      }
    }

    const analysis = await analyzeMedicalReportText({ rawText, reportType, language });
    return res.json({
      ...analysis,
      extractedTextPreview: rawText.slice(0, 600),
      uploadedFileName: req.file?.originalname || null,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Report analysis error', error: err.message });
  }
};
