import express from 'express';
import { 
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
  searchDocument
} from '../controllers/secretariat.js';
import { validateDocumentVerification } from '../middleware/validation.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Ensure all routes are protected with auth middleware
router.get('/', auth, getDocuments);
router.get('/search', auth, searchDocument);
router.get('/:id', auth, getDocument);
router.post('/', auth, validateDocumentVerification, createDocument);
router.put('/:id', auth, validateDocumentVerification, updateDocument);
router.delete('/:id', auth, deleteDocument);

export default router;