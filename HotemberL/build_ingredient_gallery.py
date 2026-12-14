"""Rebuild the offline ingredient comparison page from the progress CSV."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent
with (root / 'ingredient-svg-progress.csv').open(encoding='utf-8-sig') as source:
    rows = list(csv.DictReader(source))
art = {}
for row in rows:
    key = row['ingredient_id']
    path = root / row['svg_path']
    assert key not in art and path.stem == 'ingredient_' + key
    row['source_jpg'] = Path(row['source_jpg']).as_uri()
    art[key] = path.read_text(encoding='utf-8')
    if row['game_id'] and row['interaction'] == 'slice':
        copy = root / 'assets/slicing' / (row['game_id'] + '.svg')
        assert copy.read_text(encoding='utf-8') == art[key], key

def js(obj):
    return json.dumps(obj, ensure_ascii=False).replace('</', r'<\/')

html = """<!doctype html>
<html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>HotemberL · Sổ nguyên liệu</title>
<style>
*{box-sizing:border-box}body{margin:0;color:#41281f;background:#fbf5e8;font:15px/1.5 system-ui}
header,main,nav{max-width:1512px;margin:auto;padding:18px}
h1{letter-spacing:-1px;margin:0;font-size:30px}header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}
a{color:#775039}nav{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fbf5e8;position:sticky;top:0;z-index:2;border-bottom:1px solid #dfd1b8}
input,select,button{font:inherit;color:inherit;background:white;border:1px solid #d8c6a5;border-radius:12px;padding:9px}input{flex:1;min-width:170px}
button{cursor:pointer}button:hover{background:#f8d792}button:disabled{opacity:.45}
main{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,344px),1fr))}
article{min-width:0;border-radius:20px;background:#fffdf7;border:1px solid #ebdabe;padding:15px}
h2{font-size:18px;margin:0;display:flex;align-items:center;gap:10px}
small{font-size:13px;color:#886444}b{color:#a34223}figure{margin:10px auto;display:flex;justify-content:center;align-items:center;gap:12px}
figure img{object-fit:contain;display:block;border-radius:10px}figure div{text-align:center}
.woodBoard{margin:auto;max-width:320px;background:repeating-linear-gradient(0deg,#eeb77c 0 2px,#ffdaaa 2px 30px);border-radius:14px;overflow:hidden;touch-action:none;cursor:crosshair}
.woodBoard svg,.woodBoard img{display:block;width:100%;height:auto;user-select:none}
.woodBoard .whole,.woodBoard .marker,.drawing .portion,.drawing .reserve{display:none}
.drawing .whole,.drawing .marker{display:block}.portionText{display:flex;justify-content:space-around;margin:8px 0;font-size:13px}
footer{margin-top:10px;font-size:13px;color:#795839}#msg{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#46291f;color:white;border-radius:10px;padding:10px}#msg:empty{display:none}
</style>
<header><div><small>HOTEMBERL &nbsp; / &nbsp; BẾP MÈO</small><h1>Sổ nguyên liệu</h1></div><div><a href="ingredient-svg-progress.csv">Tiến độ</a> · <a href="ingredient-game-unmatched.csv">Mã chưa ghép</a> · <a href="index.html#practice">Tập cắt</a></div></header>
<nav><input id="search" type="search" placeholder="Tìm ID, tên hoặc mã game" aria-label="Tìm nguyên liệu">
<select id="kind" aria-label="Thao tác"><option value="">Mọi thao tác</option><option value="slice">Cắt</option><option value="pour">Đổ</option><option value="sprinkle">Rắc</option><option value="display">Hiển thị</option></select>
<select id="state" aria-label="Đối chiếu"><option value="">Tất cả</option><option value="linked">Đã ghép mã</option><option value="missing">Chưa ghép mã</option><option value="review">Cần xem lại</option></select>
<button id="prev">←</button><span id="count"></span><button id="next">→</button></nav>
<main id="grid"></main><div id="msg" role="status"></div>
<script>
const $=id=>document.getElementById(id), book={},seasonArt={},route='practice',items={}
let timer
function toast(s){$('msg').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',2200)}
const rows=""" + js(rows) + """,sliceArt=""" + js(art) + """
</script>
<script>""" + (root / "slicing.js").read_text(encoding="utf-8-sig") + """</script>
<script>
const labels={slice:'Cắt',pour:'Đổ',sprinkle:'Rắc',display:'Hiển thị'}
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
let page=0
function render(){
 masks.clear()
 const q=norm($('search').value.trim()),filter=$('state').value
 const list=rows.filter(r=>(!$('kind').value||r.interaction===$('kind').value)&&
 (!filter||filter==='review'&&r.status==='needs_review'||filter==='linked'&&r.game_id||filter==='missing'&&!r.game_id)&&
 (/^[0-9]+$/.test(q)?r.ingredient_id===q:norm(r.name_vi+' '+r.game_id).includes(q)))
 const start=page*20
 $('count').textContent=(list.length?start+1:0)+'–'+Math.min(list.length,start+20)+' / '+list.length
 $('prev').disabled=!page
 $('next').disabled=start+20>=list.length
 $('grid').innerHTML=list.slice(start,start+20).map((r,i)=>{
 const id=r.ingredient_id
 items[id]={name:r.name_vi}
 return `<article><h2><small>#${id}</small> ${r.name_vi}</h2>
 <small>${labels[r.interaction]} · ${r.game_id||'Chưa ghép mã'}</small>
 <figure><a href="${r.source_jpg}" target="_blank"><img width="175" height="125" src="${r.source_jpg}" alt="JPG ${id}"></a><div><a href="${r.svg_path}" target="_blank"><img width="48" height="48" src="${r.svg_path}" alt="SVG"></a><small>48 px</small></div></figure>
 ${r.interaction==='slice'?sliceBoard(id,i,0,500,250):'<div class="woodBoard" style="cursor:default"><img src="'+r.svg_path+'" alt="'+r.name_vi+'"></div>'}
 <footer>${r.status==='needs_review'?'<b>Cần xem lại · </b>':''}${r.notes}</footer></article>`
 }).join('')||'Không tìm thấy nguyên liệu.'
 window.scrollTo(0,0)
}
for(const k of ['search','kind','state'])$(k).oninput=()=>{page=0;render()}
$('prev').onclick=()=>{page--;render()}
$('next').onclick=()=>{page++;render()}
render()
</script></html>"""
(root / 'ingredient-svg-gallery.html').write_text(html, encoding='utf-8')

