// The small answers a phone gives to a touch: a tick under the finger and a
// short note. Nothing is downloaded, both are made on the phone.
let audio,silent=false;
try{silent=localStorage.getItem('partner-tap-sounds')==='off';}catch{/* Keep the default. */}
export const tapSounds={
    get on(){return !silent;},
    set(on){silent=!on;try{localStorage.setItem('partner-tap-sounds',on?'on':'off');}catch{/* This session only. */}}
};

const buzzes={tap:8,tick:5,lock:18,done:[20,60,40],no:[28,45,28,45,28]};
export function buzz(kind){try{navigator.vibrate?.(buzzes[kind]);}catch{/* Not every phone can. */}}
const notes={key:[[1150,0,.028,.035]],lock:[[340,0,.08,.09],[510,.05,.1,.07]],
    done:[[523,0,.2,.09],[659,.09,.2,.09],[784,.18,.2,.09],[1047,.27,.5,.1]],no:[[190,0,.12,.1],[150,.12,.18,.1]],
    horn:[[466,0,.09,.07],[587,0,.09,.05],[466,.14,.16,.07],[587,.14,.16,.05]],yum:[[620,0,.07,.06],[880,.07,.1,.06]]};
export function chime(kind){
    if(silent)return;
    try{
        audio??=new AudioContext();
        if(audio.state==='suspended')audio.resume();
        for(const [pitch,at,length,volume] of notes[kind]){
            const note=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+at;
            note.type=kind==='key'?'triangle':'sine';note.frequency.value=pitch;
            gain.gain.setValueAtTime(0,start);
            gain.gain.linearRampToValueAtTime(volume,start+.006);
            gain.gain.exponentialRampToValueAtTime(.0001,start+length);
            note.connect(gain).connect(audio.destination);
            note.start(start);note.stop(start+length+.02);
        }
    }catch{/* Sound is a bonus. */}
}
