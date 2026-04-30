import express from 'express';

import chatCtrl from '../controller/chatCtrl.js';
import authMiddlewares from '../middlewares/authMiddlewares.js';

const router = express.Router();

router.post('/chat/:firstId/:secondId', authMiddlewares, chatCtrl.createChat);
router.get('/chat/', authMiddlewares, chatCtrl.userChats);
router.delete('/chat/:id', authMiddlewares, chatCtrl.deleteChat);


export default router;