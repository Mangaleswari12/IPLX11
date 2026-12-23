import { writeFileSync } from 'node:fs'

import { retainedPlayers } from './src/data/retainedPlayers.js'
import { releasedPlayers } from './src/data/releasedPlayers.js'
import { teamPurse } from './src/data/teamPurse.js'
import { trades } from './src/data/trades.js'

const data = {
  retainedPlayers,
  releasedPlayers,
  teamPurse,
  trades
}

writeFileSync(
  '../Backend/ipl2027_data.json',
  JSON.stringify(data, null, 2)
)

console.log('IPL 2027 data exported successfully!')