import express from 'express'
const router = express.Router()

router.get('/', (req: any, res: any) => {
  res.json({ message: 'Client routes working' })
})

export default router
