import {Router} from 'express';
import { authenticationController, userController } from './modules/index.js';



export const router=Router();
router.use('/auth',authenticationController)
router.use('/user',userController)