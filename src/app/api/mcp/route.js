import { behind } from '@/lib/portfolio/door'
import { portfolioServer } from '@/lib/portfolio/tools'

// The portfolio for an AI
export const { GET, POST, DELETE, OPTIONS } = behind('portfolio', portfolioServer)
