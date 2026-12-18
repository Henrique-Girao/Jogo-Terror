import { entrance } from './hall'
import { kitchenRooms } from './kitchen'
import { living } from './living'
import { dining, study } from './east'
import { lower } from './basement'
import { upper } from './upstairs'
import { attic } from './attic'
export function build() {
  entrance()
  kitchenRooms()
  living()
  study()
  dining()
  upper()
  lower()
  attic()
}
