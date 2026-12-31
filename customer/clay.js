// The Farzii stick man in chocolate clay. Each picture is one moment of an
// order, made for this app, and the size keeps its place while it loads.
const size={rider:[831,760],carry:[973,728],cook:[800,725],packed:[571,713],five:[942,704],bring:[1000,536],shrug:[678,694],oops:[468,659],phone:[495,704],cheer:[460,760],mini:[430,431],word:[900,303]};
export const clay=(name,now)=>'<img class="clay" src="media/clay/'+name+'.webp" width="'+size[name][0]+'" height="'+size[name][1]+'" alt="" draggable="false"'+(now?'':' decoding="async"')+'>';
export const him=(name,cls='')=>'<span class="him '+cls+'" aria-hidden="true">'+clay(name)+'</span>';
