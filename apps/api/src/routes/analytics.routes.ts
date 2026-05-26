import { Router } from 'express'
import authenticate from '../middleware/authenticate'
import {
  getMonthlySummaryHandler,
  getMonthlyTrendHandler,
  getCategoryBreakdownHandler,
  getAnomaliesHandler,
} from '../controllers/analytics.controller'

const router = Router()

router.use(authenticate)

router.get('/summary', getMonthlySummaryHandler)
router.get('/monthly', getMonthlyTrendHandler)
router.get('/by-category', getCategoryBreakdownHandler)
router.get('/anomalies', getAnomaliesHandler)

export default router
