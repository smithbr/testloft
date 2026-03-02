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

const app = express()
const PORT = process.env.PORT || 3001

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
app.use('/auth', authLimiter, authRouter)
app.use('/api/repos', reposRouter)
app.use('/api/suites', suitesRouter)
app.use('/api/test-cases', testCasesRouter)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Testloft backend running on http://localhost:${PORT}`)
})

export default app
