import { Router } from 'express'
import authenticate from '../middleware/authenticate'
import {
  getBudgetsHandler,
  getBudgetByIdHandler,
  setBudgetHandler,
  deleteBudgetHandler,
  getBudgetUtilizationHandler,
} from '../controllers/budget.controller'

const router = Router()

router.use(authenticate)

router.get('/', getBudgetsHandler)
router.get('/utilization', getBudgetUtilizationHandler)
router.get('/:id', getBudgetByIdHandler)
router.post('/', setBudgetHandler)
router.delete('/:id', deleteBudgetHandler)

export default router
