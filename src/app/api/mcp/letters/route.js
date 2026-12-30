import { lettersServer } from '@/lib/letters/tools'
import { behind } from '@/lib/portfolio/door'

// The letters from the contact page for an AI
export const { GET, POST, DELETE, OPTIONS } = behind('letters', lettersServer)
