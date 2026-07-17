import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import mammoth from 'mammoth';
import { analyzeResume } from '../services/geminiService.mjs';
import profileModel from '../models/profileModel.mjs';

const router = express.Router();

// Ensure uploads directory exists
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.doc', '.txt']);
const ALLOWED_MIME_TYPES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
]);
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// Reject disallowed file types/extensions before they ever hit disk, and
// cap upload size, to prevent arbitrary-file-upload and disk-fill abuse.
const upload = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE_BYTES },
    fileFilter: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
            return cb(new Error('Unsupported file type. Please upload a PDF, DOC, DOCX, or TXT file.'));
        }
        cb(null, true);
    },
});
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

router.post('/', (req, res, next) => {
    upload.single('resume')(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            const message = err.code === 'LIMIT_FILE_SIZE'
                ? 'File is too large. Maximum size is 10MB.'
                : err.message;
            return res.status(400).json({ success: false, error: message });
        } else if (err) {
            return res.status(400).json({ success: false, error: err.message });
        }
        next();
    });
}, async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, error: 'No file uploaded' });
        }
        await delay(1200);
        console.log(`Saved resume file to: ${req.file.path}`);
        
        let extractedText = '';
        const ext = path.extname(req.file.originalname).toLowerCase();
        
        if (ext === '.pdf') {
            const buffer = fs.readFileSync(req.file.path);
            const parser = new PDFParse({ data: buffer });
            const result = await parser.getText();
            await parser.destroy();
            extractedText = result.text;
        } else if (ext === '.docx' || ext === '.doc') {
            const result = await mammoth.extractRawText({ path: req.file.path });
            extractedText = result.value;
        } else {
            extractedText = fs.readFileSync(req.file.path, 'utf8');
        }

        console.log(`Extracted text from resume, length: ${extractedText.length} characters.`);
        
        // Get Gemini analysis
        console.log("Sending resume text to Gemini...");
        const analysis = await analyzeResume(extractedText);
        console.log("Received response from Gemini.");

        // Save to in-memory profile (scoped to this browser's session)
        profileModel.updateProfile(req.sessionId, {
            resumeFile: req.file.originalname,
            resumeText: extractedText,
            resumeAnalysis: analysis,
            resumeScore: 94
        });

        res.json({
            success: true,
            fileName: req.file.originalname,
            size: req.file.size,
            analysisResult: analysis
        });
    } catch (err) {
        console.error("Error saving or parsing resume:", err);
        res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

export default router;
