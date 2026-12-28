import { userRoute } from '@/lib/api-route'
import { getLeaderboard } from '@/lib/learning'

export const GET = userRoute((_req, user) => getLeaderboard(user))
