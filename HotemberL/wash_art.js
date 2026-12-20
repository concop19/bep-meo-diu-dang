// All props are drawn around local (0,0). The playable scene uses a 340 × 420 viewBox.
const washProps={
 bowl:`<ellipse cy="25" rx="24" ry="6" fill="#d3ab82"/><path fill="#b7dad8" d="M-42-8Q-39 29 0 27T42-8Z"/><path fill="#fffcdf" stroke="none" d="M-38-6Q-30 21 0 21T38-6Z"/><ellipse cy="-9" rx="42" ry="16" fill="#fffbe9"/><ellipse cy="-9" rx="35" ry="11" fill="#a7ceca" stroke="#348c93"/><path d="M-12 13Q-4 4 6 12L14 8V18L6 14Q-4 22-12 13" fill="#358899" stroke="none"/><circle cx="-7" cy="13" r="1.3" fill="white" stroke="none"/>`,
 bone:`<g transform="rotate(-27)"><path fill="#ffefd0" d="M-15-6C-23-26-39-6-26 0C-39 9-20 24-15 6H15C22 24 38 8 27 0C37-10 22-23 15-6Z"/><path d="M-10-2H7" stroke="white" stroke-width="4"/></g>`,
 paper:`<path d="M-23-7L-13-23L9-18L24-4L16 17L-8 22L-26 8Z" fill="#fffde7"/><path d="M-20-7L-5-1L-12 17M-4-1L11-14L18 3L6 10" stroke="#d9b992" fill="none"/><ellipse cx="6" cy="5" rx="9" ry="6" fill="#dc8843" stroke="none"/>`,
 bin:`<path d="M-36-25L-29 31Q0 42 29 31L36-25" fill="#de7856"/><path d="M-30-23L-24 25Q-7 34 13 30L18-22" fill="#f89865" stroke="none"/><ellipse cy="-25" rx="40" ry="12" fill="#ffba81"/><ellipse cy="-25" rx="34" ry="8" fill="#633c2d"/><path d="M-14-3V17M0-3V19M14-3V17" stroke="#a94f39" stroke-width="5"/>`,
 sink:`<rect x="-65" y="-31" width="130" height="69" rx="19" fill="#73a9ad"/><rect x="-65" y="-39" width="130" height="68" rx="19" fill="#d7ede8"/><rect x="-57" y="-31" width="114" height="52" rx="16" fill="#46757e"/><rect x="-54" y="-18" width="108" height="36" rx="14" fill="#83cdd3" stroke="none"/><path d="M-41-8H-14M20 6h15" stroke="white" stroke-width="4"/>`,
 tap:`<path fill="#87aeb5" d="M-35 23V-12Q-35-38-8-38H4Q28-38 28-13V2H10V-13Q10-21 1-21H-7Q-17-21-17-10V23Z"/><path d="M-29 9V-12Q-29-32-8-32H5Q21-32 21-17" fill="none" stroke="#f3ffff" stroke-width="5"/><rect x="7" y="-6" width="24" height="12" rx="4" fill="#cae6dc"/><rect x="-43" y="14" width="34" height="12" rx="5" fill="#c1e1de"/><path d="M-35-4H-50V-18" fill="none" stroke-width="7"/><rect x="-63" y="-23" width="26" height="10" rx="5" fill="#ef8057"/>`,
 rack:`<rect x="-56" y="-19" width="112" height="54" rx="12" fill="#d78948"/><rect x="-56" y="-29" width="112" height="53" rx="12" fill="#fed28a"/>${Array.from({length:7},(_,i)=>`<path d="M${-42+i*14}-17v29" stroke="#ae652c" stroke-width="5"/>`).join('')}`,
 sponge:`<path d="M-31-6Q-31-20-18-20H20Q32-20 32-5V14Q32 25 20 25H-18Q-31 25-31 14Z" fill="#5aa19a"/><rect x="-32" y="-25" width="64" height="40" rx="12" fill="#ffd66a"/><g fill="#de8b39" stroke="none"><circle cx="-22" cy="4" r="3"/><circle cx="22" cy="-15" r="4"/><ellipse cy="0" rx="10" ry="7"/><circle cx="-11" cy="-10" r="4"/><circle cy="-14" r="4"/><circle cx="11" cy="-10" r="4"/></g>`,
 cloth:`<g transform="rotate(-12)"><rect x="-32" y="-24" width="64" height="51" rx="10" fill="#e37f69"/><rect x="-34" y="-30" width="68" height="48" rx="9" fill="#fff0cc"/><path d="M-22-28v44M-7-28v44M8-28v44M23-28v44M-32-19h64M-32-3h64M-32 10h64" stroke="#e97161" opacity=".56" stroke-width="7"/></g>`,
 brush:`<path d="M-13-8Q-18 13-32 26Q0 37 32 26Q17 13 13-8Z" fill="#ffcc65"/><path d="M-8 6L-16 27M0 7V29M9 6L16 27" stroke="#b7783e"/><rect x="-5" y="-51" width="10" height="49" rx="5" fill="#c88756"/><rect x="-17" y="-13" width="34" height="16" rx="6" fill="#6aa89a"/>`,
 lemon:`<rect x="-19" y="-27" width="38" height="58" rx="12" fill="#88c7a0"/><rect x="-10" y="-36" width="20" height="11" rx="3" fill="#fcf6cb"/><path d="M0-36v-7h20" stroke-width="6"/><ellipse cy="3" rx="15" ry="11" fill="#ffe067" transform="rotate(-30)"/><path d="M1-8Q2-20 14-15Q12-6 1-8" fill="#589050"/>`,
 star:`<path fill="#ffe16e" stroke="#fff" d="M0-21Q2-3 16 0Q2 3 0 21Q-2 3-16 0Q-2-3 0-21"/>`
}
function washProp(id,x,y,s=1,attr=''){
 return `<g transform="translate(${x} ${y}) scale(${s})" ${attr} stroke="#623f30" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${washProps[id]}</g>`
}
function washIcon(id){
 return `<svg viewBox="-71 -53 142 106" width="78" height="60">${washProp(id,0,4,id==='sink'||id==='rack'?1:1.22)}</svg>`
}
function washPlate(flat=false){
 return `<circle cy="8" r="101" fill="#427483" opacity=".48"/><circle r="102" fill="#fffdf0" stroke="#62412d" stroke-width="4"/><circle r="94" fill="none" stroke="${flat?"#ce7358":"#388897"}" stroke-width="4"/><circle r="${flat?72:80}" fill="url(#wcChina)" stroke="#80b3ac" stroke-width="2"/>
 ${Array.from({length:12},(_,i)=>`<g transform="rotate(${i*30}) translate(0 -87)" fill="#438e9d"><ellipse rx="6" ry="3"/><path d="M4 0L10-4V4Z"/></g>`).join('')}<path d="M-47-49Q-34-64-14-65" fill="none" stroke="white" stroke-width="7" stroke-linecap="round"/>`
}
function washSpill(x,y,a,b,index){
 const sauce=['#bf5625','#b07925','#914326'][index%3]
 return `<g transform="translate(${x} ${y}) scale(${a/70} ${b/70}) rotate(${index*71})">
 <path d="M-65-13Q-73-39-41-42Q-22-80 5-61Q45-66 41-37Q78-25 55 2Q76 40 31 41Q6 82-21 52Q-50 65-48 30Q-80 15-65-13" fill="${sauce}" opacity=".7"/>
 <path d="M-44-17Q-23-55 7-35M-27 15Q6 50 35 20" fill="none" stroke="#ffc364" stroke-width="8" stroke-linecap="round"/>
 <g fill="#8a4529"><circle cx="19" cy="-10" r="8"/><circle cx="-57" cy="43" r="6"/><circle cx="51" cy="-42" r="5"/></g>
 <path d="M-19-3l-6-5M-5 15l9-3M30-31l5 4" stroke="#677633" stroke-width="6" stroke-linecap="round"/>
 <path d="M-29-46l13-6M30 27l10-3" stroke="#ffe5b3" stroke-width="4" stroke-linecap="round"/></g>`
}
function washFoam(x,y,i){
 return `<g transform="translate(${x} ${y})" fill="#f9ffff" stroke="#a0dce5" stroke-width="1.4"><circle r="${14+i%5}" /><circle cx="11" cy="-10" r="8"/><circle cx="-5" cy="-5" r="5" fill="white" stroke="none"/></g>`
}

// Offline SVG artwork from the supplied CatVietnam cleanup prototype.
const washSprites = {
    cat(mood = 'normal') {
      const mouth = mood === 'happy'
        ? `<path d="M26 36 Q32 43 38 36" fill="#f08080" stroke="#5a3825" stroke-width="2" stroke-linecap="round"/>`
        : `<path d="M27 35 Q30 38 32 35 Q34 38 37 35" fill="none" stroke="#5a3825" stroke-width="2" stroke-linecap="round"/>`;
      const eyes = mood === 'happy'
        ? `<path d="M20 29 Q23 25 26 29" fill="none" stroke="#5a3825" stroke-width="2.5" stroke-linecap="round"/>
           <path d="M38 29 Q41 25 44 29" fill="none" stroke="#5a3825" stroke-width="2.5" stroke-linecap="round"/>`
        : `<g class="cat-eye"><ellipse cx="23" cy="29" rx="3" ry="3.5" fill="#462b1c"/><circle cx="24" cy="27.8" r="1" fill="#fff"/></g>
           <g class="cat-eye"><ellipse cx="41" cy="29" rx="3" ry="3.5" fill="#462b1c"/><circle cx="42" cy="27.8" r="1" fill="#fff"/></g>`;
      return `<svg viewBox="0 0 64 70" class="w-full h-full">
        <!-- Body & Apron -->
        <ellipse cx="32" cy="57" rx="18" ry="13" fill="#fff5e4" stroke="#6c4427" stroke-width="2.5"/>
        <path d="M21 48 L43 48 L46 66 Q32 70 18 66 Z" fill="#f3a683" stroke="#6c4427" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="26" y="55" width="12" height="7" rx="2" fill="#ffeaa7" stroke="#6c4427" stroke-width="1.5"/>
        <!-- Ears -->
        <path d="M13 24 L15 6 L27 16 Z" fill="#fff5e4" stroke="#6c4427" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M16 19 L17 11 L23 17 Z" fill="#f7b7a3"/>
        <path d="M51 24 L49 6 L37 16 Z" fill="#e59a5b" stroke="#6c4427" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M48 19 L47 11 L41 17 Z" fill="#f7b7a3"/>
        <!-- Head -->
        <ellipse cx="32" cy="30" rx="22" ry="18" fill="#fff5e4" stroke="#6c4427" stroke-width="2.5"/>
        <!-- Calico patch -->
        <path d="M35 12 Q49 14 52 26 Q42 25 36 19 Z" fill="#e59a5b"/>
        <path d="M14 20 Q20 13 27 14 Q24 22 14 22 Z" fill="#7c5a44"/>
        <!-- Cheeks -->
        <ellipse cx="18" cy="34" rx="4" ry="2.2" fill="#f9b5b5" opacity="0.8"/>
        <ellipse cx="46" cy="34" rx="4" ry="2.2" fill="#f9b5b5" opacity="0.8"/>
        ${eyes}
        <!-- Nose & Mouth -->
        <polygon points="30,32 34,32 32,34.5" fill="#e87e7e"/>
        ${mouth}
        <!-- Paws -->
        <circle cx="19" cy="54" r="5" fill="#fff5e4" stroke="#6c4427" stroke-width="2"/>
        <circle cx="45" cy="54" r="5" fill="#fff5e4" stroke="#6c4427" stroke-width="2"/>
      </svg>`;
    },

    bowl(state = 'dirty') {
      const dirt = state === 'dirty'
        ? `<ellipse cx="38" cy="24" rx="20" ry="7" fill="#d99a4e" opacity="0.78"/>
           <circle cx="30" cy="23" r="3" fill="#c0392b" opacity="0.7"/>
           <path d="M42 22 Q48 25 52 21" stroke="#8e5828" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
        : '';
      const soap = state === 'soapy'
        ? `<circle cx="26" cy="21" r="6" fill="#fff" opacity="0.95"/>
           <circle cx="35" cy="18" r="8" fill="#fff" opacity="0.95"/>
           <circle cx="46" cy="21" r="7" fill="#fff" opacity="0.95"/>
           <circle cx="39" cy="25" r="6" fill="#eaf8ff" opacity="0.92"/>
           <circle cx="29" cy="26" r="4.5" fill="#eaf8ff" opacity="0.9"/>`
        : '';
      const shine = state === 'clean'
        ? `<path d="M22 19 Q34 15 44 18" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.9"/>
           <path d="M56 12 L58 17 L63 19 L58 21 L56 26 L54 21 L49 19 L54 17 Z" fill="#ffe066"/>`
        : '';
      return `<svg viewBox="0 0 76 58" class="w-full h-full drop-shadow-md">
        <!-- Base foot -->
        <ellipse cx="38" cy="51" rx="16" ry="4.5" fill="#dce7f2" stroke="#53789c" stroke-width="2"/>
        <!-- Outer body -->
        <path d="M8 23 Q10 50 38 50 Q66 50 68 23 Z" fill="#f7fafd" stroke="#53789c" stroke-width="2.4"/>
        <!-- Blue Vietnamese floral pattern -->
        <path d="M12 31 Q38 41 64 31" fill="none" stroke="#3b6fa0" stroke-width="2.2" stroke-dasharray="6 4"/>
        <circle cx="26" cy="39" r="3" fill="#3b6fa0"/>
        <circle cx="38" cy="42" r="3.4" fill="#3b6fa0"/>
        <circle cx="50" cy="39" r="3" fill="#3b6fa0"/>
        <!-- Rim -->
        <ellipse cx="38" cy="23" rx="30" ry="11" fill="#edf4fa" stroke="#53789c" stroke-width="2.4"/>
        <ellipse cx="38" cy="23" rx="25" ry="8" fill="#ffffff"/>
        ${dirt}${soap}${shine}
      </svg>`;
    },

    plate(state = 'dirty') {
      const dirt = state === 'dirty'
        ? `<path d="M22 28 Q38 18 52 30 Q40 40 24 33 Z" fill="#e29f54" opacity="0.72"/>
           <circle cx="48" cy="26" r="4" fill="#c0392b" opacity="0.65"/>
           <circle cx="32" cy="32" r="2.6" fill="#5e8c31" opacity="0.8"/>`
        : '';
      const soap = state === 'soapy'
        ? `<circle cx="30" cy="26" r="7" fill="#fff"/>
           <circle cx="41" cy="24" r="9" fill="#eaf8ff"/>
           <circle cx="50" cy="28" r="6" fill="#fff"/>
           <circle cx="36" cy="32" r="6" fill="#fff"/>`
        : '';
      const shine = state === 'clean'
        ? `<path d="M24 22 Q36 16 48 20" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
           <path d="M60 10 L62 15 L67 17 L62 19 L60 24 L58 19 L53 17 L58 15 Z" fill="#ffe066"/>`
        : '';
      return `<svg viewBox="0 0 80 56" class="w-full h-full drop-shadow-md">
        <ellipse cx="40" cy="31" rx="35" ry="19" fill="#edf4fa" stroke="#53789c" stroke-width="2.4"/>
        <ellipse cx="40" cy="30" rx="26" ry="13" fill="#ffffff" stroke="#3b6fa0" stroke-width="1.8" stroke-dasharray="5 3"/>
        ${dirt}${soap}${shine}
      </svg>`;
    },

    chopsticks(state = 'dirty') {
      const dirt = state === 'dirty'
        ? `<circle cx="58" cy="18" r="4" fill="#c0392b" opacity="0.7"/>
           <circle cx="54" cy="28" r="4.5" fill="#d99a4e" opacity="0.85"/>`
        : '';
      const soap = state === 'soapy'
        ? `<circle cx="46" cy="22" r="6" fill="#fff"/>
           <circle cx="56" cy="20" r="6.5" fill="#eaf8ff"/>
           <circle cx="36" cy="28" r="5" fill="#fff"/>`
        : '';
      const shine = state === 'clean'
        ? `<path d="M62 8 L64 12 L68 14 L64 16 L62 20 L60 16 L56 14 L60 12 Z" fill="#ffe066"/>`
        : '';
      return `<svg viewBox="0 0 78 46" class="w-full h-full drop-shadow-md">
        <path d="M8 32 L68 10" stroke="#7c4f2b" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M8 32 L68 10" stroke="#b97f4c" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M12 39 L72 19" stroke="#7c4f2b" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M12 39 L72 19" stroke="#c88d57" stroke-width="3.5" stroke-linecap="round"/>
        ${dirt}${soap}${shine}
      </svg>`;
    },

    spoon(state = 'dirty') {
      const dirt = state === 'dirty'
        ? `<ellipse cx="52" cy="19" rx="9" ry="5" fill="#d99a4e" opacity="0.85"/>
           <circle cx="55" cy="18" r="2.2" fill="#c0392b"/>`
        : '';
      const soap = state === 'soapy'
        ? `<circle cx="48" cy="18" r="6.5" fill="#fff"/>
           <circle cx="56" cy="20" r="6" fill="#eaf8ff"/>`
        : '';
      const shine = state === 'clean'
        ? `<path d="M62 6 L64 10 L68 12 L64 14 L62 18 L60 14 L56 12 L60 10 Z" fill="#ffe066"/>`
        : '';
      return `<svg viewBox="0 0 74 44" class="w-full h-full drop-shadow-md">
        <path d="M8 32 L42 20" stroke="#6c7a89" stroke-width="7.5" stroke-linecap="round"/>
        <path d="M8 32 L42 20" stroke="#dfe6ec" stroke-width="4.2" stroke-linecap="round"/>
        <ellipse cx="53" cy="18" rx="14" ry="8.5" transform="rotate(-18 53 18)" fill="#ecf2f7" stroke="#6c7a89" stroke-width="2.4"/>
        ${dirt}${soap}${shine}
      </svg>`;
    },

    trash() {
      return `<svg viewBox="0 0 36 32" class="w-full h-full drop-shadow-sm">
        <path d="M8 18 L12 8 L22 6 L30 14 L26 25 L14 27 Z" fill="#fffdf7" stroke="#b9a993" stroke-width="2" stroke-linejoin="round"/>
        <path d="M12 16 L18 14 L23 19" fill="none" stroke="#c7b59e" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="20" cy="15" r="2.2" fill="#e29f54" opacity="0.65"/>
      </svg>`;
    },

    sponge() {
      return `<svg viewBox="0 0 56 44" class="w-full h-full drop-shadow-md">
        <rect x="4" y="14" width="48" height="24" rx="8" fill="#52b788" stroke="#2d6a4f" stroke-width="2.2"/>
        <rect x="4" y="6" width="48" height="22" rx="8" fill="#ffd95a" stroke="#b7791f" stroke-width="2.2"/>
        <circle cx="16" cy="14" r="2.5" fill="#e0a82e"/>
        <circle cx="29" cy="19" r="3" fill="#e0a82e"/>
        <circle cx="40" cy="12" r="2.2" fill="#e0a82e"/>
        <circle cx="12" cy="22" r="1.8" fill="#e0a82e"/>
      </svg>`;
    },

    cloth() {
      return `<svg viewBox="0 0 56 44" class="w-full h-full drop-shadow-md">
        <path d="M8 22 Q16 6 48 12 Q52 28 38 36 Q18 40 8 22 Z" fill="#fff3e0" stroke="#9e7452" stroke-width="2.2"/>
        <path d="M18 13 L30 35 M30 11 L40 32 M12 24 L46 19" stroke="#e4b68c" stroke-width="2.5" opacity="0.8"/>
        <circle cx="14" cy="12" r="4" fill="#fff" opacity="0.9"/>
        <circle cx="46" cy="28" r="3.5" fill="#eaf8ff" opacity="0.9"/>
      </svg>`;
    },

    broom() {
      return `<svg viewBox="0 0 56 56" class="w-full h-full drop-shadow-md">
        <path d="M44 6 L26 28" stroke="#9c6644" stroke-width="6" stroke-linecap="round"/>
        <path d="M18 26 L32 34 L22 50 Q12 48 6 40 Z" fill="#e9c46a" stroke="#8d5b34" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M15 33 L11 43 M20 35 L16 46 M25 37 L20 48" stroke="#b98332" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="17" y="25" width="16" height="5" rx="2" transform="rotate(30 25 27)" fill="#c94c4c" stroke="#7a2c2c" stroke-width="1.6"/>
      </svg>`;
    },

    mop() {
      return `<svg viewBox="0 0 60 60" class="w-full h-full drop-shadow-md">
        <path d="M48 6 L30 36" stroke="#3b82f6" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="20" y="34" width="20" height="7" rx="3" fill="#60a5fa" stroke="#1e40af" stroke-width="2"/>
        <path d="M10 46 Q18 38 30 40 Q42 38 50 46 Q48 56 30 55 Q12 56 10 46 Z" fill="#f1f8ff" stroke="#7aa2c4" stroke-width="2"/>
        <path d="M18 44 Q20 52 24 53 M30 42 Q30 52 32 54 M42 44 Q39 52 37 53" stroke="#9bc4e2" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    },

    faucet() {
      return `<svg viewBox="0 0 56 50" class="w-full h-full drop-shadow-md">
        <path d="M26 42 L26 20 Q26 10 38 10 Q46 10 46 20 L46 24" fill="none" stroke="#90a4ae" stroke-width="8" stroke-linecap="round"/>
        <path d="M26 42 L26 20 Q26 10 38 10 Q46 10 46 20 L46 24" fill="none" stroke="#cfd8dc" stroke-width="4" stroke-linecap="round"/>
        <path d="M42 29 L40 42 M46 30 L46 44 M50 29 L52 42" stroke="#4fc3f7" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    },

    rack() {
      return `<svg viewBox="0 0 56 46" class="w-full h-full drop-shadow-md">
        <path d="M8 38 L18 10 M48 38 L38 10 M10 28 L46 28 M8 38 L48 38" stroke="#9c6644" stroke-width="4" stroke-linecap="round"/>
        <circle cx="28" cy="20" r="9" fill="#fff" stroke="#53789c" stroke-width="2"/>
      </svg>`;
    },

    fan(spinning = false) {
      return `<svg viewBox="0 0 56 56" class="w-full h-full drop-shadow-md">
        <rect x="20" y="44" width="16" height="8" rx="4" fill="#64748b"/>
        <rect x="25" y="34" width="6" height="12" fill="#94a3b8"/>
        <circle cx="28" cy="22" r="18" fill="#e0f2fe" stroke="#0284c7" stroke-width="3"/>
        <g class="${spinning ? 'fan-spinning' : ''}" style="transform-origin:28px 22px;">
          <ellipse cx="28" cy="12" rx="4.5" ry="8" fill="#38bdf8"/>
          <ellipse cx="28" cy="32" rx="4.5" ry="8" fill="#38bdf8"/>
          <ellipse cx="18" cy="22" rx="8" ry="4.5" fill="#38bdf8"/>
          <ellipse cx="38" cy="22" rx="8" ry="4.5" fill="#38bdf8"/>
        </g>
        <circle cx="28" cy="22" r="4" fill="#0369a1"/>
      </svg>`;
    }
  };

function washPic(id,x,y,size,state='dirty',angle=0){
 const src=washSprites[id](state)
 const [,a,b]=src.match(/viewBox="0 0 (\d+) (\d+)"/)
 return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size/a}) translate(${-a/2} ${-b/2})">${src.slice(src.indexOf('>')+1,src.lastIndexOf('</svg>'))}</g>`
}
const wcRepeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
function washDefs(){
 const tile=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-30 0L0-30L30 0L0 30Z" fill="none" stroke="${c}" stroke-width="1.6"/><g fill="${c}">${wcRepeat(4,i=>`<path transform="rotate(${i*90})" d="M0-4Q-11-13 0-23Q11-13 0-4"/>`)}</g><circle r="5" fill="#d4a05c"/></g>`
 return `<defs>
 ${[['top','#ffdeaa','#e5a36d'],['rust','#ffab7e','#c34b35'],['jade','#89d5b6','#278579'],['aqua','#6eb7c8','#c0f0e7'],['silver','#edf7fb','#94b7c6']].map(([id,a,b])=>`<linearGradient id="wc${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop stop-color="${b}" offset="1"/></linearGradient>`).join('')}
 <radialGradient id="wcChina"><stop stop-color="#fffdf3"/><stop offset=".85" stop-color="#fff5dc"/><stop offset="1" stop-color="#9ac9d0"/></radialGradient>
 <pattern id="wcTile" width="120" height="120" patternUnits="userSpaceOnUse"><rect width="120" height="120" fill="#fff0cd"/><path d="M0 0h60v60H0ZM60 60h60v60H60Z" fill="#f6e5c6"/><path d="M0 0H120V120H0ZM0 60H120M60 0V120" stroke="#b99e76" fill="none" opacity=".62"/><g opacity=".49">${tile(30,30,'#6cac9d')+tile(90,30,'#d79b6a')+tile(30,90,'#d79b6a')+tile(90,90,'#6cac9d')}</g></pattern>
 <pattern id="wcWood" width="340" height="56" patternUnits="userSpaceOnUse"><rect width="340" height="56" fill="url(#wctop)"/><path d="M0 1H340M0 43Q65 34 111 44T230 45T340 33M38 15q56-6 120 1M240 17h62" fill="none" stroke="#b27348" stroke-width="1.5" opacity=".38"/><ellipse cx="203" cy="31" rx="16" ry="4" fill="none" stroke="#b27348" opacity=".37"/><path d="M0 4H340M8 19h35M133 27h44" stroke="#ffe5b3" stroke-width="2"/></pattern>
 <pattern id="wcCheck" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#fff2c9"/><path fill="#e57557" opacity=".57" d="M0 0h11v22H0ZM0 0h22v11H0Z"/></pattern>
 </defs>`
}
function wcLabel(x,y,text,width=106,color='#fff7dc'){
 return `<g transform="translate(${x} ${y})"><rect x="${-width/2}" y="-13" width="${width}" height="26" rx="13" fill="${color}" stroke="#855338" stroke-width="1.6"/><text y="5" class="wcText">${text}</text></g>`
}
function wcPolish(id,p,previous){
 const dx=p.x-previous.x,dy=p.y-previous.y
 const tilt=db.settings.motion?Math.max(-18,Math.min(18,dx*2)):0
 const bubbles=id==='sponge'?washFoam(-24,-15,1)+washFoam(18,-24,4)+washFoam(28,6,2):''
 const streaks=db.settings.motion&&Math.hypot(dx,dy)>2?
  `<g transform="rotate(${Math.atan2(dy,dx)*180/Math.PI})" stroke="white" stroke-linecap="round" opacity=".8"><path d="M-57-13H-25M-50 9H-27" stroke-width="4"/><path d="M-66-4H-39" stroke-width="2"/></g>`:''
 return `<g transform="translate(${p.x} ${p.y})">${streaks}<g transform="rotate(${tilt})">${washProp(id,0,0,1.06)}${bubbles}</g></g>`
}
function wcIllustration(key,x,y,width,angle=0){
 return `<image href="${tableArt[key]}" x="${x-width/2}" y="${y-width*7/18}" width="${width}" height="${width*7/9}" transform="rotate(${angle} ${x} ${y})"/>`
}
function wcBasket(x,food,count,art){
 const dark=food?'#206656':'#a9442d',light=food?'#b0ecd1':'#ffca96'
 return `<g transform="translate(${x} 356)" class="wcShadow" stroke="${dark}" stroke-width="3">
 <path d="M-63-27Q-59-45-47-45H47Q59-45 63-27L55 18H-55Z" fill="${dark}"/>
 <path d="M-63-27L-48-46H48L63-27" fill="none" stroke="${light}" stroke-width="6"/>
 ${art?.length?art.map((key,i)=>wcIllustration(key,food?0:(i%2?18:-16),-22-i*6,food?78:57,food?0:i*18)).join(''):count?food?wcRepeat(Math.min(count,4),i=>washPic(i%2?'plate':'bowl',0,-17-6*i,73)):washProp('paper',-16,-23,.83)+washPic('trash',19,-24,42):''}
 <path d="M-65-18H65L56 34Q55 42 46 42H-46Q-55 42-56 34Z" fill="url(#wc${food?'jade':'rust'})"/>
 <rect x="-69" y="-25" width="138" height="12" rx="6" fill="${light}"/>
 <path d="M-48-3L-44 27M48-3L44 27M-36-3L-33 27M36-3L33 27" stroke="${dark}" opacity=".65" stroke-width="5" stroke-linecap="round"/>
 <rect x="-17" y="-9" width="34" height="7" rx="4" fill="${dark}" stroke="none"/>
 <g stroke="none">${wcLabel(0,18,(food?tr('Bát đĩa','Dishes'):tr('Rác','Trash'))+' · '+count,94)}</g></g>`
}
function wcTable(w){
 const t=w.tables[w.ti],sorted=w.stage!=='sort'
 return `<rect width="340" height="420" fill="url(#wcTile)"/>
 <rect x="6" y="15" width="328" height="289" rx="46" fill="#a76238" stroke="#764124" stroke-width="4"/>
 <rect x="5" y="5" width="330" height="286" rx="45" fill="url(#wcWood)" stroke="#90502c" stroke-width="4"/>
 <rect x="13" y="13" width="314" height="269" rx="38" fill="none" stroke="#ffebbd" stroke-width="3"/>
 <path d="M42 8H97V291H42Q27 290 27 282V19Q28 8 42 8" fill="url(#wcCheck)" opacity=".6"/>
 ${wcLabel(170,25,w.n?tr('Bàn ','Table ')+(t.id+1):tr('Quầy bếp','Counter'),94)}
 ${washDirt(w)}
 ${w.items.map(o=>`<g class="wcShadow" data-thing="${o.id}">${wcThing(o,o.x,o.y)}</g>`).join('')}
 ${sorted?`<rect x="18" y="315" width="304" height="89" rx="23" fill="#fff3d6" stroke="#bc855e" stroke-width="3"/>${washProp('cloth',85,352,.88)}${washProp('sponge',255,352,.92)}${wcLabel(85,388,tr('Khăn lau','Cloth'))}${wcLabel(255,388,tr('Bọt xà phòng','Soapy pad'),135)}`:wcBasket(w.n?83:170,false,w.refuse,w.basketArt?.[0])+ (w.n?wcBasket(257,true,w.collected,w.basketArt?.[1]):'')}`
}
function wcThing(o,x,y){
 if(tableArt[o.art]){
  const width=o.utensil?92:o.dish?100:76
  const stack=[...(o.pile||[]),o.art]
  return stack.map((key,i)=>wcIllustration(key,x,y-i*6,width,o.angle)).join('')+
   (o.count>1?wcLabel(x,y+18,'×'+o.count,44):'')
 }
 // Compatibility with saves made before individual designs were introduced.
 if(o.kind==='paper'||o.kind==='bone')return washProp(o.kind,x,y,.95)
 return wcRepeat(Math.min(4,o.count),i=>washPic(o.kind,x,y-i*7,o.dish?90:46,'dirty',o.angle))+(o.count>1?wcLabel(x,y+14,'×'+o.count,44):'')
}
function wcFloor(w){
 const dry=w.stage==='dry',fan=dry||w.stage==='fan'
 return `<rect width="340" height="420" fill="url(#wcTile)"/>
 ${[0,224].map(x=>`<g transform="translate(${x} -14)"><rect y="5" width="116" height="93" rx="19" fill="#965638"/><rect width="116" height="88" rx="19" fill="url(#wcWood)" stroke="#834628" stroke-width="3"/><rect x="32" width="51" height="88" fill="url(#wcCheck)"/>${washPic('bowl',58,41,72,'clean')}</g>`).join('')}
 <rect x="87" y="386" width="166" height="42" rx="12" fill="#78b39c" stroke="#366e63" stroke-width="4"/>
 <path d="M0 405H87M253 405H340" stroke="#814a2c" stroke-width="31"/>
 <text x="170" y="410" class="wcText" style="fill:white">↓ ${tr('CỬA RA','EXIT')} ↓</text>
 <g id="wcWet">${w.wet.map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*39})"><ellipse rx="36" ry="16" fill="#6fbacb" opacity=".29"/><path d="M-23-6h29M12 7h12" stroke="white" stroke-width="3" stroke-linecap="round"/></g>`).join('')}</g>
 ${fan?'':washDirt(w)}
 <g id="wcDust">${w.dust.map(d=>`<g data-dust="${d.id}" transform="translate(${d.x} ${d.y})"><ellipse cy="8" rx="23" ry="11" fill="#865731" opacity=".25"/>${wcRepeat(12,i=>`<circle cx="${Math.cos(i*2.4)*i*1.9}" cy="${Math.sin(i*2.4)*i*1.35}" r="${11-i*.7}" fill="${['#927562','#ba9981','#786457'][i%3]}"/>`)}<path d="M-16-6l6 2M3 2l4-4M10 12l9-3" stroke="#ffc24f" stroke-width="5" stroke-linecap="round"/></g>`).join('')}</g>
 ${washPic('fan',170,42,87,dry)}
 ${fan?wcLabel(170,102,dry?tr('Đang hong khô','Drying'):tr('Bật quạt','Fan on'),143):''}
 ${dry?`<g id="wcWind" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"><path d="M137 124Q48 216 88 291M169 128Q198 190 159 298M198 124Q289 217 247 312"/></g>`:''}`
}

function wcSink(w){
 const cold=w.stage==='cold'||w.stage==='coldRack',n=cold?w.cold:w.n-w.done,m=cold?w.n-w.cold:w.done
 const pick=w.stage==='take',holding=w.stage==='coldRack'
 const left=n-(pick||cold?0:1),right=m-(holding?1:0)
 const pile=(x,count,state,flip)=>`<g class="wcShadow">${wcRepeat(Math.min(count,5),i=>`<g transform="translate(${x} ${119-i*10}) scale(1 ${flip?-1:1})">${washPic(i%2?'plate':'bowl',0,0,87,state)}</g>`)}</g>`
 return `<rect width="340" height="420" fill="url(#wcWood)"/><rect width="340" height="98" fill="url(#wcTile)"/>
 <rect x="7" y="172" width="326" height="238" rx="44" fill="url(#wcsilver)" stroke="#526676" stroke-width="4"/>
 <rect x="19" y="184" width="302" height="214" rx="36" fill="url(#wcaqua)" stroke="#598f99" stroke-width="3"/>
 <ellipse cx="170" cy="285" rx="36" ry="32" fill="#6b99a5" stroke="#d9f4f5" stroke-width="7"/>
 ${wcRepeat(17,i=>`<circle cx="${31+(i*91)%279}" cy="${209+i*53%165}" r="${3+i%5}" fill="#e7ffff" opacity=".55"/>`)}
 ${washProp('tap',149,53,1.07)}
 ${wcLabel(170,82,w.tap?tr('Tắt','Off'):cold?tr('Nước lạnh','Cold'):tr('Mở nước','Tap'),95,w.tap?'#99e6f0':'#fff2b3')}
 ${washProp('rack',55,123,.78)}${washProp('rack',285,123,washLevel()>=3?.94:.78)}
 <g id="wcLeft">${pile(55,left,cold?'clean':'dirty',cold)}</g><g id="wcRight">${pile(285,right,'clean',false)}</g>
 ${wcLabel(55,159,(cold?tr('Sạch','Clean'):tr('Bẩn','Dirty'))+' · '+left,93)}
 ${wcLabel(285,159,tr('Chờ','Wait')+' · '+right,93)}
 ${pick?`<ellipse cx="170" cy="285" rx="88" ry="86" fill="#fff" fill-opacity=".19" stroke="white" stroke-dasharray="8 6" stroke-width="3"/>${wcLabel(170,285,tr('Đặt ở đây','Place here'),116)}`:''}
 ${!pick&&!cold||holding?`<g id="wcDish" transform="translate(170 285) scale(.94)">${washPlate((holding?w.cold:w.done)%2)}${['rinse','rack','coldRack'].includes(w.stage)?'':`<g transform="translate(-170 -285)">${washDirt(w)}</g>`}
 ${w.stage==='rinse'?`<g id="wcSud">${wcRepeat(31,i=>washFoam(Math.cos(i*2.4)*Math.sqrt(i)*12,Math.sin(i*2.4)*Math.sqrt(i)*12,i))}</g>`:''}
 ${['rack','coldRack'].includes(w.stage)?washProp('star',44,-46,1.4)+washProp('star',-42,17):''}</g>`:''}
 ${w.tap?`<g id="wcStream" pointer-events="none">${wcRepeat(4,i=>`<path d="M${161+i*6} 94v94" stroke="${i%2?'#e3ffff':'#4dc4ec'}" stroke-width="6" stroke-linecap="round"/>`)}<ellipse cx="170" cy="192" rx="28" ry="8" fill="#fff" opacity=".75"/></g>`:''}
 ${w.stage==='soap'||w.stage==='scrub'?`<g class="wcShadow">${washProp('lemon',50,334,1.04)}${washProp('sponge',289,342,1.04)}${w.stage==='scrub'?washFoam(284,330,2)+washFoam(302,323,1):''}</g>${wcLabel(51,384,tr('Xà phòng','Soap'),93)}${wcLabel(287,384,tr('Bọt biển','Sponge'),92)}`:''}`
}

// Extend the counter and the view out the window on tall phones.
function wcSurround(phase){
 const leaf=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 12Q-6-11-17-19Q-21-7-11-1M-2 2Q16-28 18-16Q21-9-2 2M0 12Q-30 10-27-3Q-13-4 0 12" fill="#77a35c" stroke="#45694a" stroke-width="2"/><path d="M-15 7H15L12 26H-12Z" fill="#e77c4c" stroke="#955031" stroke-width="2"/><rect x="-18" y="4" width="36" height="7" rx="3" fill="#ffb777" stroke="#955031" stroke-width="2"/></g>`
 const floor=phase===2
 return `<rect x="-150" y="-230" width="640" height="870" fill="url(#wc${phase===1?'Wood':'Tile'})"/>
 <g stroke="#8e5638" stroke-width="3"><rect x="-5" y="-156" width="350" height="144" fill="#a5dcde"/>
 <path d="M0-43Q50-108 111-48T240-45Q286-108 340-67V-8H0Z" fill="#8dbb78" stroke="none"/>
 <path d="M-5-27Q35-59 81-38T199-37Q281-81 340-29V-3H-5Z" fill="#59996c" stroke="none"/>
 <path d="M73-112L42-63M93-112L64-70M261-106L242-74" opacity=".53" stroke-width="9" stroke="white"/>
 ${[15,114,226,315].map(x=>`<rect x="${x}" y="-158" width="9" height="145" fill="#edb573"/>`).join('')}
 <rect x="-8" y="-19" width="356" height="16" rx="4" fill="#c7854f"/></g>
 ${leaf(37,-45)}${leaf(286,-45)}
 ${floor?`<path d="M87 418h166v225H87Z" fill="#659988"/><path d="M98 427h144m-144 6h144m-144 8h144" stroke="#bde3ca" stroke-width="3"/>`:`<rect y="421" width="340" height="200" fill="url(#wcWood)"/><rect y="427" width="340" height="14" fill="#a4643a"/><path fill="url(#wcCheck)" d="M29 422h67v63l-67-4Z"/><path d="M29 422h67v63l-67-4Z" stroke="#ab714a" fill="none" stroke-width="2"/><rect x="184" y="458" width="94" height="12" rx="6" fill="#915637"/><rect x="185" y="452" width="92" height="10" rx="5" fill="#f8ce71" stroke="#854f33" stroke-width="2"/>`}`
}
