# V1 track, grind removed only (everything else exactly V1). Render with:
#   source clean_v1_env.sh; python3 -c "import sys,runpy,song_v1; song_v1.GAPS=[]; sys.modules['song']=song_v1; runpy.run_path('render.py', run_name='__main__')"
export VAMP_DEGRIT=vln:18x2,vln_lo:18x2,chop:18x2,psal:14x2,dulc:12x2,casc:12x2,lute:8,org_lead:10,shovel:14x2
export VAMP_OUT=../VAMPIRE_EPIDEMIC_V1_CLEAN.wav VAMP_OUT_JSON=/dev/null
