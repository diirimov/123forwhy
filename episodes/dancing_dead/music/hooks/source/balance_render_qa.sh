#!/usr/bin/env bash
# bash balance_render_qa.sh OUT [1 2 3]: balance + render in parallel, then measure
O=$1; shift; K=${*:-1 2 3}; for k in $K; do python3 render_dd.py $k --balance --stems --out $O & done; wait; python3 dd_qa.py $O $K
