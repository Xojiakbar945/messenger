import express from 'express';

import messageCtrl from '../controller/messageCtrl.js';
import authMiddlewares from '../middlewares/authMiddlewares.js';

const router = express.Router();

router.post('/message', authMiddlewares, messageCtrl.createMessage);
router.get('/message/:id', authMiddlewares, messageCtrl.getMessages);
router.put('/message/:id', authMiddlewares, messageCtrl.UpdateMessage);
router.delete('/message/:id', authMiddlewares, messageCtrl.deleteMessage);


export default router;