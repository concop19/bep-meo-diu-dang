const wardrobe=JSON.parse(kitchen.match(/const wardrobe = (.*);/)[1])
let serial=0
const make=(role,size,opts={})=>{
 const doctor=role==='doctor',market=role==='market',royal=role==='royal',taster=role==='taster'
 const coat=opts.outfit|| (doctor?'doctor':royal?'royal':taster?'strawberry_apron':role==='chef'?'fish_apron':'chef')
 const hat=opts.headwear|| (doctor?'glasses':market?'straw_hat':taster?'strawberry_hat':'chef_hat')
 const prop=opts.prop===null?'':(opts.prop||(doctor?'pointer':taster?'bowl_chopsticks':market?'basket':'spoon'))
 const expr=opts.expr||(doctor?'happy':'joy')
 const prefix='pet'+(++serial)+'-'
 let svg=base.replace('id="layer-z2">','id="layer-z2">'+getFaceSVG(expr,false))
 .replace('id="layer-z3">','id="layer-z3">'+(wardrobe.outfits[coat]||''))
 .replace('id="layer-z4">','id="layer-z4">'+(wardrobe.headwear[hat]||''))
 .replace('id="layer-z5">','id="layer-z5">'+(prop&&wardrobe.props[prop]?wardrobe.props[prop]:''))
 .replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
 if(opts.noShadow)svg=svg.replace(`id="${prefix}layer-z0"`,`id="${prefix}layer-z0" display="none"`)
 return `<i class="pet mascot${opts.cls?' '+opts.cls:''}" data-rig="${prefix}" style="--size:${size}px">${svg}</i>`
}
make.face=(expr,isBlinking,prefix='')=>{
 const html=getFaceSVG(expr,isBlinking)
 return prefix?html.replaceAll('url(#','url(#'+prefix):html
}
return make
