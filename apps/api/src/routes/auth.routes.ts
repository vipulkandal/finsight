import { Router } from 'express'
import { registerHandler, loginHandler, refreshHandler, logoutHandler } from '../controllers/auth.controller'
import authenticate from '../middleware/authenticate'
import rateLimit from 'express-rate-limit'

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // max 10 attempts per 15 min per IP
  message: { status: 'error', message: 'Too many attempts, try again later' },
})

router.post('/register', authLimiter, registerHandler)
router.post('/login', authLimiter, loginHandler)
router.post('/refresh', refreshHandler)
router.post('/logout', authenticate, logoutHandler)

export default router
