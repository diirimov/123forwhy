#!/bin/bash
# paints every plate at final quality (about 2 to 3 minutes on 4 cores)
cd "$(dirname "$0")/.."; printf '%s\n' "field.js 3" "farm.js wide 4" "farm.js gable 4" "bedroom.js 5" "attic.js 5" "boots.js 4" | xargs -P 4 -I{} sh -c 'node bake/{}' && echo ALL_BAKED
