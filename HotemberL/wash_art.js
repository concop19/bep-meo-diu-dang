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
function washRoom(){
 return `<defs>
 <pattern id="wcTile" width="42" height="38" patternUnits="userSpaceOnUse"><rect width="42" height="38" fill="#fff4d8"/><rect width="40" height="36" rx="4" fill="#b6d9c6"/><path d="M5 6h18" stroke="#daeee0" stroke-width="3"/></pattern>
 <pattern id="wcWood" width="340" height="62" patternUnits="userSpaceOnUse"><rect width="340" height="62" fill="#f6cb94"/><path d="M0 1H340M12 45q20-6 45-3t53 0M237 18q29 5 66 0" fill="none" stroke="#e3ae78" stroke-width="2"/><path d="M0 4H340" stroke="#ffe1af" stroke-width="3"/></pattern>
 <radialGradient id="wcChina"><stop stop-color="#fffcec"/><stop offset=".83" stop-color="#fff8df"/><stop offset="1" stop-color="#bbd8d3"/></radialGradient>
 </defs><rect width="340" height="420" fill="url(#wcTile)"/><path d="M0 98H340V420H0Z" fill="url(#wcWood)"/><path d="M0 98H340" stroke="#ae7750" stroke-width="7"/>
 <g stroke="#654432" stroke-width="2.6" stroke-linejoin="round"><path d="M15 61Q-7 23 28 49Q23 9 45 22Q56 27 41 51Q81 21 62 55L46 67Z" fill="#6eaa70"/><path d="M12 57h47l-6 32q-18 6-35 0Z" fill="#f59066"/><rect x="8" y="54" width="54" height="9" rx="4" fill="#ffbb83"/><path d="M25 75v2m20-2v2m-14 2q4 5 8 0" fill="none" stroke-linecap="round"/></g>
 ${washProp('lemon',301,65,.85)}${washProp('sponge',253,80,.65)}`
}
function washPlate(){
 return `<circle cy="8" r="101" fill="#427483" opacity=".48"/><circle r="102" fill="#fffdf0" stroke="#62412d" stroke-width="4"/><circle r="94" fill="none" stroke="#388897" stroke-width="4"/><circle r="80" fill="url(#wcChina)" stroke="#80b3ac" stroke-width="2"/>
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
