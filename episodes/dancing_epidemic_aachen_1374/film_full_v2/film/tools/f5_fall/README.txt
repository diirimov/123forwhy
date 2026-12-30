BRUNO's fall (beats 50.3-56.9), made with MuJoCo (pip install mujoco; Apache 2.0). Not needed for rendering: the result is src/f5_fall.js.
model.py body of 21 parts, joint limits, muscles of limited strength | keys.py the poses he aims at | ref.py/ik.py they become joint angles | dance_q.npz the tired dance as start
mpc.py  NAME=x SEED=1 N=110 IT=3 python3 mpc.py -> mpc_x.pkl (about 2 min): every 0.05 s many ways of using the muscles for the next half second are simulated, the best are mixed
export.py x OUT.js 0.12  -> src/f5_fall.js (0.12: the last beat and a half a little quicker, so that the chest strikes on beat 55) | fall_f1.npz the chosen run (beat, qpos, help at the hips in N)
