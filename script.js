const player = document.getElementById("player");
const playBtn = document.getElementById("play");
const progress = document.getElementById("progress");
const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const title = document.getElementById("musicTitle");
const subtitle = document.getElementById("musicSubtitle");
const lyricsContainer = document.getElementById("lyrics");

let lyrics = [];

/* PLAY / PAUSE */
playBtn.addEventListener("click", () => {
    if(player.paused){
        player.play();
        playBtn.textContent = "⏸";
    }else{
        player.pause();
        playBtn.textContent = "▶";
    }
});

/* LOAD AUDIO */
player.addEventListener("loadedmetadata", () => {
    progress.max = player.duration;
    duration.textContent = formatTime(player.duration);
});

/* TIME UPDATE */
player.addEventListener("timeupdate", () => {
    progress.value = player.currentTime;
    currentTime.textContent = formatTime(player.currentTime);
    updateLyrics();
});

/* SEEK */
progress.addEventListener("input", () => {
    player.currentTime = progress.value;
});

/* FORMAT TIME */
function formatTime(s){
    const m = Math.floor(s/60);
    const sec = Math.floor(s%60);
    return `${m}:${sec.toString().padStart(2,"0")}`;
}

/* LOAD LRC */
async function loadLRC(){
    const res = await fetch("lyrics/musica.lrc");
    const text = await res.text();

    parseLRC(text);
}

/* PARSE LRC */
function parseLRC(text){

    const lines = text.split("\n");
    lyrics = [];
    lyricsContainer.innerHTML = "";

    lines.forEach(line => {

        const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);

        if(!match) return;

        const time = parseInt(match[1])*60 + parseFloat(match[2]);
        const text = match[3];

        lyrics.push({time,text});

        const p = document.createElement("p");
        p.textContent = text;
        lyricsContainer.appendChild(p);

    });
}

/* UPDATE LYRICS */
function updateLyrics(){

    const ps = document.querySelectorAll(".lyrics p");

    let index = lyrics.length - 1;

    for(let i=0;i<lyrics.length;i++){
        if(player.currentTime >= lyrics[i].time){
            index = i;
        }
    }

    ps.forEach(p => p.classList.remove("active"));

    if(ps[index]){
        ps[index].classList.add("active");
        ps[index].scrollIntoView({behavior:"smooth",block:"center"});
    }
}

/* INIT */
loadLRC();