import express from 'express';
import multer from 'multer';
import {
  createFicheWithUpload,
  getFichesByUser,
  getFicheById,
  updateFiche,
  deleteFiche,
  getAllFiches,
} from "../controllers/fiche.controller.js"

const router = express.Router();

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const upload = multer({ storage });

router.post('', upload.single('file'), createFicheWithUpload);
router.get('/user/:userId', getFichesByUser);
router.get('/userFiches', getAllFiches);
router.get('/:ficheId', getFicheById);
router.put('/:ficheId', updateFiche);
router.delete('/:ficheId', deleteFiche);

export default router;
