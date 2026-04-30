import express from 'express';

import userCtrl from '../controller/userCtrl.js';
import authMiddlewares from '../middlewares/authMiddlewares.js';

const router = express.Router();

router.get('/user', authMiddlewares, userCtrl.getAll);
router.get('/user/:id', authMiddlewares, userCtrl.getOneUser);
router.delete('/user/:id', authMiddlewares, userCtrl.deleteUser);
router.put('/user/:id', authMiddlewares, userCtrl.UpdateUser);


export default router;