function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function safeJson(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export function createGiftHtml(gift) {
  const exportGift = structuredClone(gift);
  delete exportGift.cloudAccess;
  delete exportGift.shareToken;
  const data = safeJson(exportGift);
  const title = escapeHtml(gift.title || "Một món quà dành riêng cho bạn");
  const recipient = escapeHtml(gift.recipientName || "người thương");
  const html = `<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#173c34"><title>${title}</title>
<style>
:root{color-scheme:light;--ink:#20352e;--paper:#fbf7f0;--pine:#244b40;--accent:#b56b73}*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 15% 10%,#f2e3d5,transparent 40%),var(--paper);color:var(--ink);font-family:Georgia,'Times New Roman',serif;min-height:100vh}.wrap{width:min(760px,calc(100% - 32px));margin:auto;padding:46px 0 80px}.top{text-align:center;color:#7e8175;font:11px Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase}.seal{display:grid;place-items:center;width:58px;height:58px;border:1px solid #caa98e;border-radius:50%;margin:28px auto;color:var(--accent);font-size:30px}.hero{text-align:center;padding:22px 14px 44px;border-bottom:1px solid #e4d8ca}.hero h1{font-size:clamp(38px,8vw,68px);line-height:1.05;font-weight:400;margin:10px 0 16px}.hero h1 em{color:var(--accent);font-style:italic}.hero p{font-size:18px;line-height:1.8;color:#65736c;white-space:pre-line}.from{margin-top:25px;font:12px Arial,sans-serif;letter-spacing:.13em;text-transform:uppercase;color:#889087}.open-button,.next-button,.reply button{border:0;border-radius:30px;background:var(--pine);color:white;padding:13px 23px;font:12px Arial,sans-serif;letter-spacing:.03em;cursor:pointer}.open-button{margin-top:22px}.section{padding:35px 14px;border-bottom:1px solid #e4d8ca;animation:fade-in .65s ease both}.section h2{font-size:29px;font-weight:400;margin:0 0 18px}.section p{white-space:pre-line;line-height:1.9;font-size:17px;color:#53635b}.gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}.gallery img{width:100%;height:220px;object-fit:cover;border-radius:8px}.media{width:100%;max-height:420px;border-radius:8px;margin:12px 0}.next-row{text-align:center;padding-top:18px}.final{margin:34px 0;padding:32px 22px;border-radius:16px;background:#e9e2d5;text-align:center}.final p{font-size:21px}.reply{margin-top:35px;padding:28px 14px;border-top:1px solid #e4d8ca}.reply textarea{width:100%;min-height:110px;padding:14px;border:1px solid #d5c7b7;border-radius:8px;background:#fffdf9;font:16px Arial,sans-serif}.reply button{margin-top:10px}.secret-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px}.secret-item{border:1px solid #e1d5c6;background:#fffaf2;padding:14px;text-align:left;border-radius:8px;color:var(--ink);cursor:pointer}.secret-item strong{display:block;font:15px Georgia,serif;margin-bottom:8px}.secret-item span{display:block;font:12px/1.7 Arial,sans-serif;color:#66756a;white-space:pre-line}.ornament-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.ornament-button{display:grid;place-items:center;min-height:68px;border:1px solid #cdd8cc;border-radius:50%;background:#e5ede3;color:#31594b;font-size:23px;cursor:pointer}.ornament-button:nth-child(3n){background:#f2e1df;border-color:#e6c9c3;color:#a55f6c}.ornament-button:nth-child(3n+2){background:#eee4ce;border-color:#e5d3ad;color:#a77e3e}.advent-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.advent-item{border:1px solid #e1d6c4;background:#f2eadb;padding:13px 7px;min-height:64px;text-align:center;color:#5f725f;border-radius:4px;cursor:pointer}.advent-item strong{display:block;font:21px Georgia,serif}.advent-item span{display:block;font:10px/1.6 Arial,sans-serif;white-space:pre-line;margin-top:7px}.end{text-align:center;color:#8d958d;font:11px Arial,sans-serif;letter-spacing:.12em;margin-top:42px}.flower-scene{height:155px;display:flex;justify-content:center;align-items:end;gap:15px;overflow:hidden;margin:14px 0 22px}.bloom{position:relative;width:65px;height:115px;transform-origin:bottom;animation:sway 3.3s ease-in-out infinite}.bloom:nth-child(2){height:145px;animation-delay:-1.2s}.bloom:nth-child(3){animation-delay:-2s}.stem{position:absolute;left:50%;bottom:0;width:4px;height:77%;background:linear-gradient(#78936f,#385f49);transform:translateX(-50%);border-radius:4px}.flower-head{position:absolute;left:50%;top:12px;width:46px;height:46px;transform:translateX(-50%);animation:unfold 1.3s cubic-bezier(.2,.8,.2,1) both}.petal{position:absolute;left:50%;top:0;width:17px;height:28px;border-radius:60% 60% 45% 45%;background:linear-gradient(145deg,#f4c9c8,#bc7382);transform-origin:50% 100%;box-shadow:0 2px 5px rgba(90,40,50,.1)}.petal:nth-child(1){transform:translateX(-50%) rotate(0deg)}.petal:nth-child(2){transform:translateX(-50%) rotate(60deg)}.petal:nth-child(3){transform:translateX(-50%) rotate(120deg)}.petal:nth-child(4){transform:translateX(-50%) rotate(180deg)}.petal:nth-child(5){transform:translateX(-50%) rotate(240deg)}.petal:nth-child(6){transform:translateX(-50%) rotate(300deg)}.flower-center{position:absolute;left:50%;top:50%;width:11px;height:11px;border-radius:50%;background:#dfb56f;transform:translate(-50%,-50%)}.leaf{position:absolute;bottom:32%;left:50%;width:25px;height:12px;border-radius:100% 0 100% 0;background:#86a183;transform:translateX(-80%) rotate(-24deg)}.bloom:nth-child(2) .petal{background:linear-gradient(145deg,#f8e2c8,#d39a68)}.bloom:nth-child(3) .petal{background:linear-gradient(145deg,#f5d5df,#ae7189)}@keyframes unfold{from{opacity:0;transform:translateX(-50%) scale(.12) rotate(-30deg)}to{opacity:1;transform:translateX(-50%) scale(1) rotate(0)}}@keyframes sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}@keyframes fade-in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}@media(max-width:520px){.wrap{padding-top:28px}.section{padding:27px 8px}.hero p{font-size:16px}}
</style></head><body><main class="wrap"><div class="top">Một món quà được làm riêng cho</div><div class="seal">✳</div><section class="hero"><h1>${recipient},<br><em>điều này dành cho bạn.</em></h1><p>${escapeHtml(gift.subtitle || "Có vài điều mình muốn gửi đến bạn theo một cách thật đặc biệt.")}</p><div class="from">Từ ${escapeHtml(gift.senderName || "một người thương")}</div><button class="open-button" id="openGift">Mở món quà này ✧</button></section><div id="giftSections"></div><div class="end">MADE WITH CARE · GIFTLOVE</div></main>
<script type="application/json" id="giftData">${data}</script><script>
(function(){
 const gift=JSON.parse(document.getElementById('giftData').textContent);
 const root=document.getElementById('giftSections');
 const defs={opening:'Lời mở đầu',story:'Câu chuyện của chúng mình',memory:'Một kỷ niệm',yearReview:'Nhìn lại một năm',openWhen:'Thư mở khi…',gallery:'Những khoảnh khắc',ornaments:'Cây thông lời chúc',advent:'24 ngày điều lành',letter:'Một lá thư',audio:'Lời nhắn bằng giọng nói',video:'Một đoạn phim',final:'Điều muốn gửi lại'};
 const story=gift.story||{};
 function make(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node}
 function sectionFor(id){
  const section=make('section','section'+(id==='final'?' final':''));
  section.append(make('h2','',defs[id]||'Một điều riêng'));
  let paragraphs=[];
  if(id==='opening'&&story.opening)paragraphs=[story.opening];
  if(id==='story')paragraphs=[story.firstMeet,story.whatILove].filter(Boolean);
  if(id==='memory'&&story.favoriteMemory)paragraphs=[story.favoriteMemory];
  if(id==='yearReview')paragraphs=[story.firstMeet,story.favoriteMemory].filter(Boolean);
  if(id==='letter')paragraphs=[story.letter,story.promise].filter(Boolean);if(id==='letter'&&!paragraphs.length&&story.whatILove)paragraphs=[story.whatILove];
  if(id==='final'&&story.finalMessage)paragraphs=[story.finalMessage];
  paragraphs.forEach(value=>section.append(make('p','',value)));
  const media=gift.media||[];
  if(id==='openWhen'){
   const entries=(story.openWhenLetters||[]).filter(item=>item.message);
   if(entries.length){const grid=make('div','secret-grid');entries.forEach(item=>{const card=make('button','secret-item');card.type='button';card.append(make('strong','',item.label),make('span','', 'Chạm để mở lời nhắn'));let opened=false;card.addEventListener('click',()=>{opened=!opened;card.querySelector('span').textContent=opened?item.message:'Chạm để mở lời nhắn'});grid.append(card)});section.append(grid)}
  }
  if(id==='ornaments'){
   const entries=(story.ornamentMessages||[]).filter(Boolean);
   if(entries.length){const tree=make('div','ornament-grid');entries.forEach((message,index)=>{const button=make('button','ornament-button','✧');button.type='button';button.title='Mở lời chúc';button.addEventListener('click',()=>{button.textContent=message;button.classList.add('revealed')});tree.append(button)});section.append(tree)}
  }
  if(id==='advent'){
   const entries=(story.adventMessages||[]).slice(0,24);
   if(entries.length){const grid=make('div','advent-grid');entries.forEach((message,index)=>{const button=make('button','advent-item');button.type='button';button.append(make('strong','',String(index+1).padStart(2,'0')),make('span','', 'Mở lời nhắn'));button.addEventListener('click',()=>{button.querySelector('span').textContent=message;button.classList.add('revealed')});grid.append(button)});section.append(grid)}
  }
  if(id==='gallery'){
   const images=media.filter(item=>item.kind==='image');
   if(images.length){const grid=make('div','gallery');images.forEach(item=>{const image=make('img');image.src=item.dataUrl;image.alt=item.name||'Ảnh kỷ niệm';grid.append(image)});section.append(grid)}
  }
  if(id==='audio'||id==='video')media.filter(item=>item.kind===id).forEach(item=>{const player=make(id==='audio'?'audio':'video','media');player.controls=true;player.src=item.dataUrl;if(id==='video')player.playsInline=true;section.append(player)});
  if(id==='final'&&['proposal','love'].includes(gift.category)&&['romantic','warm'].includes(gift.mood)){
   const scene=make('div','flower-scene');for(let index=0;index<3;index++){const bloom=make('div','bloom');const head=make('div','flower-head');for(let petal=0;petal<6;petal++)head.append(make('i','petal'));head.append(make('i','flower-center'));bloom.append(head,make('i','stem'),make('i','leaf'));scene.append(bloom)}section.append(scene);
  }
  if(id==='gallery'&&!section.querySelector('.gallery')&&!paragraphs.length)return null;
  if(!paragraphs.length&&!section.querySelector('img, audio, video, .secret-grid, .ornament-grid, .advent-grid')&&!['opening','final'].includes(id))return null;
  return section;
 }
 let sections=(gift.blocks||[]).map(sectionFor).filter(Boolean);
 let current=0;
 function revealNext(){
  if(current>=sections.length)return;
  const section=sections[current];
  const next=make('div','next-row');
  if(current<sections.length-1){const button=make('button','next-button','Mở phần tiếp theo ↓');button.addEventListener('click',()=>{next.remove();current++;revealNext()});next.append(button)}
  else{const button=make('button','next-button','Viết lời hồi đáp ↓');button.addEventListener('click',()=>{next.remove();showReply()});next.append(button)}
  section.append(next);root.append(section);section.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function showReply(){
  const reply=make('section','reply');reply.append(make('h2','', 'Gửi lại một lời hồi đáp'),make('p','', 'Bạn có thể viết vài dòng và lưu lại thành một tệp để gửi cho người tặng.'));
  const textarea=make('textarea');textarea.id='replyText';textarea.placeholder='Điều mình muốn nói…';reply.append(textarea);
  const button=make('button','', 'Lưu lời hồi đáp');button.addEventListener('click',()=>{const value=textarea.value.trim();if(!value){alert('Hãy viết lời hồi đáp trước nhé.');return}const blob=new Blob([value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const anchor=make('a');anchor.href=url;anchor.download='loi-hoi-dap.txt';anchor.click();URL.revokeObjectURL(url)});reply.append(button);root.append(reply);reply.scrollIntoView({behavior:'smooth',block:'start'});
 }
 document.getElementById('openGift').addEventListener('click',event=>{event.currentTarget.remove();if(sections.length)revealNext();else showReply()});
})();
</script></body></html>`;

  const profile = gift.instagramProfileUrl
    ? '<a href="' + escapeHtml(gift.instagramProfileUrl) + '" target="_blank" rel="noopener noreferrer">Xem hồ sơ Instagram</a>'
    : "";
  const embeds = (gift.instagramEmbeds || []).map((item) => {
    const url = escapeHtml(item.url);
    return '<blockquote class="instagram-media" data-instgrm-permalink="' + url + '" data-instgrm-version="14"><a href="' + url + '">Xem bài viết Instagram</a></blockquote>';
  }).join("");
  const instagramSection = (profile || embeds)
    ? '<section style="margin:28px auto;max-width:658px;padding:16px;text-align:center">' + profile + embeds + '</section>' + (embeds ? '<script async src="https://www.instagram.com/embed.js"></script>' : "")
    : "";
  return html.replace("</body>", instagramSection + "</body>");

}

export function downloadFile(name, content, type = "text/html;charset=utf-8") {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
