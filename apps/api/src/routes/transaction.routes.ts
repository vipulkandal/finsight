import { Router } from 'express'
import authenticate from '../middleware/authenticate'
import {
  getTransactionsHandler,
  getTransactionByIdHandler,
  createTransactionHandler,
  updateTransactionHandler,
  deleteTransactionHandler,
} from '../controllers/transaction.controller'

const router = Router()

// All transaction routes require a valid JWT
router.use(authenticate)

router.get('/', getTransactionsHandler)
router.get('/:id', getTransactionByIdHandler)
router.post('/', createTransactionHandler)
router.put('/:id', updateTransactionHandler)
router.delete('/:id', deleteTransactionHandler)

export default router
