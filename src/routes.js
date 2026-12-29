import {Router} from 'express';
import { authenticationController, messageController, userController } from './modules/index.js';



export const router=Router({strict:true,caseSensitive:true});
router.use('/auth',authenticationController)
router.use('/user',userController)
router.use('/message',messageController)