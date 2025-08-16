import express from 'express'
const router = express.Router()

router.get('/', (req: any, res: any) => {
  res.json({ message: 'Case routes working' })
})

export default router
