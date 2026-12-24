// lab pages: set window.MORE = ['th_beats','th_base', ...] and window.LAB = 1 before loading this
document.write(['core','stage','k2_base','bd5_hands','gz_face','gs_hand3','gz_lock','jf_base','jf_flesh','jf_head','ds_face','jf_body','ds_cast','jf_act'].concat(window.MORE||[]).map(f=>`<script src="src/${f}.js"><\/script>`).join(''));
