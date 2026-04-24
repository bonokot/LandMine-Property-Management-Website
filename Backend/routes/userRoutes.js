import express from 'express';
import UserController from '../controllers/userController.js';

const router = express.Router();

router.post('/register', UserController.registerUser);
router.post('/login', UserController.login);
router.put('/update/:id', UserController.updateUserInfo);
router.put('/update/:id/password', UserController.updatePassword);
router.delete('/delete/:id', UserController.deleteUser);

export default router;