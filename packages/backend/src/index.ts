import path from 'path'
import dotenv from 'dotenv'
dotenv.config({ path: path.resolve(__dirname, '../../../.env') })

import app from './app'

const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`Testloft backend running on http://localhost:${PORT}`)
})
