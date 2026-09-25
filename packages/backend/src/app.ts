import 'express-async-errors'
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'
import { errorHandler } from './middleware/errorHandler'
import authRouter from './routes/auth'
import reposRouter from './routes/repos'
import suitesRouter from './routes/suites'
import testCasesRouter from './routes/testCases'
import runsRouter from './routes/runs'
import analyticsRouter from './routes/analytics'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  }),
)
app.use(express.json())
app.use(cookieParser())

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 15 })
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 120 })
app.use('/auth', authLimiter, authRouter)
app.use('/api/repos', apiLimiter, reposRouter)
app.use('/api/suites', apiLimiter, suitesRouter)
app.use('/api/test-cases', apiLimiter, testCasesRouter)
app.use('/api/runs', apiLimiter, runsRouter)
app.use('/api/analytics', apiLimiter, analyticsRouter)

app.use(errorHandler)

export default app
