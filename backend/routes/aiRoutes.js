import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { chatAssistant, analyzeReport } from '../controllers/aiController.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const upload = multer({
  dest: path.join(__dirname, '../uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = Router();

router.post('/assistant', chatAssistant);
router.post('/analyze-report', upload.single('reportFile'), analyzeReport);

export default router;
