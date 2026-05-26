import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import 'dotenv/config'
import errorHandler from './middleware/errorHandler'
import authRoutes from './routes/auth.routes'
import transactionRoutes from './routes/transaction.routes'
import analyticsRoutes from './routes/analytics.routes'
import budgetRoutes from './routes/budget.routes'

const app = express()
const PORT = process.env.PORT || 4000

app.use(helmet())
app.use(cors({ origin: 'http://localhost:3000', credentials: true }))
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/analytics', analyticsRoutes)
app.use('/api/budgets', budgetRoutes)

// Error handler must be last
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`)
})

export default app
