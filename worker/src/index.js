const ORIGINS = new Set(["https://giftlove-five.vercel.app","https://giftlove-brontran97-6467.vercel.app","https://giftlove-git-main-brontran97-6467.vercel.app","http://localhost:4173","http://127.0.0.1:4173"]);
const CATEGORIES = new Set(["proposal","love","family","christmas"]);
const MAX_JSON = 1500000;
const MAX_ASSET = 15 * 1024 * 1024;
const MAX_ASSETS = 20;

function cors(request) {
  const origin = request.headers.get("Origin") || "";
  const headers = {"Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization","Access-Control-Max-Age":"86400","Vary":"Origin"};
  if (ORIGINS.has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}
function json(request, body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {status,headers:{...cors(request),"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store",...extra}});
}
function fail(request, status, message, code) { return json(request,{error:{code,message}},status); }
function token(bytes = 32) {
  const data=crypto.getRandomValues(new Uint8Array(bytes)); let raw="";
  for(const value of data) raw+=String.fromCharCode(value);
  return btoa(raw).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
}
async function hash(value) {
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,"0")).join("");
}
async function equal(a,b) {
  if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false;
  let diff=0; for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i); return diff===0;
}
function cleanText(value,max=180){return String(value??"").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,max);}
async function bodyJson(request,limit=MAX_JSON){
  if(Number(request.headers.get("Content-Length")||0)>limit)throw new Error("Payload too large");
  const raw=await request.text(); if(new TextEncoder().encode(raw).byteLength>limit)throw new Error("Payload too large");
  try{return JSON.parse(raw||"{}");}catch{throw new Error("Invalid JSON");}
}
function instagram(value){
  try{
    const url=new URL(value);
    if(!["instagram.com","www.instagram.com"].includes(url.hostname.toLowerCase())||!["https:","http:"].includes(url.protocol))return null;
    const parts=url.pathname.split("/").filter(Boolean);
    if(["p","reel","tv"].includes(parts[0])&&/^[A-Za-z0-9_-]+$/.test(parts[1]||""))return {type:"post",url:"https://www.instagram.com/"+parts[0]+"/"+parts[1]+"/"};
    if(parts[0]&&/^[A-Za-z0-9._]{1,30}$/.test(parts[0]))return {type:"profile",url:"https://www.instagram.com/"+parts[0]+"/",username:parts[0]};
    return null;
  }catch{return null;}
}
function validateGift(gift){
  if(!gift||typeof gift!=="object"||Array.isArray(gift)||!CATEGORIES.has(gift.category))throw new Error("Invalid gift");
  const clean=structuredClone(gift);
  clean.title=cleanText(clean.title||"Món quà Giftlove",180);
  clean.recipientName=cleanText(clean.recipientName,100); clean.senderName=cleanText(clean.senderName,100);
  clean.media=Array.isArray(clean.media)?clean.media.slice(0,MAX_ASSETS):[];
  clean.instagramEmbeds=Array.isArray(clean.instagramEmbeds)?clean.instagramEmbeds.slice(0,10):[];
  clean.media=clean.media.map(item=>{const media={...item};delete media.dataUrl;delete media.base64;if(media.assetId&&!/^[A-Za-z0-9_-]{20,40}$/.test(media.assetId))throw new Error("Invalid asset");return media;});
  for(const embed of clean.instagramEmbeds)if(instagram(embed.url)?.type!=="post")throw new Error("Invalid Instagram post");
  delete clean.cloudAccess; delete clean.shareToken; return clean;
}
function decodeBase64(value){
  const raw=atob(String(value).replace(/-/g,"+").replace(/_/g,"/"));const result=new Uint8Array(raw.length);
  for(let i=0;i<raw.length;i++)result[i]=raw.charCodeAt(i);return result;
}
function mimeMatches(bytes,mime){
  const ascii=(start,count)=>String.fromCharCode(...bytes.slice(start,start+count));
  if(mime==="image/jpeg")return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(mime==="image/png")return bytes[0]===137&&ascii(1,3)==="PNG";
  if(mime==="image/webp")return ascii(0,4)==="RIFF"&&ascii(8,4)==="WEBP";
  if(mime==="image/gif")return ascii(0,4)==="GIF8";
  if(mime==="audio/mpeg")return ascii(0,3)==="ID3"||(bytes[0]===255&&(bytes[1]&224)===224);
  if(mime==="audio/wav")return ascii(0,4)==="RIFF"&&ascii(8,4)==="WAVE";
  if(mime==="audio/ogg")return ascii(0,4)==="OggS";
  if(["audio/mp4","audio/x-m4a","video/mp4","video/quicktime"].includes(mime))return ascii(4,4)==="ftyp";
  if(mime==="audio/webm"||mime==="video/webm")return bytes[0]===26&&bytes[1]===69&&bytes[2]===223&&bytes[3]===163;
  return false;
}
async function owner(env,id,editToken){
  if(!editToken||editToken.length<30)return null;
  const row=await env.DB.prepare("SELECT id,edit_token_hash FROM gifts WHERE id = ?").bind(id).first();
  if(!row||!(await equal(row.edit_token_hash,await hash(editToken))))return null;return row;
}
async function publishedGift(env,shareToken,origin){
  if(!shareToken||shareToken.length<30)return null;
  const row=await env.DB.prepare("SELECT g.id,v.payload_json FROM gifts g JOIN gift_versions v ON v.gift_id=g.id AND v.version=g.current_version WHERE g.share_token_hash=? AND g.status='published'").bind(await hash(shareToken)).first();
  if(!row)return null;const gift=JSON.parse(row.payload_json);
  const rows=await env.DB.prepare("SELECT asset_id FROM gift_assets WHERE gift_id=?").bind(row.id).all();
  const ids=new Set((rows.results||[]).map(item=>item.asset_id));
  gift.media=(gift.media||[]).map(item=>item.assetId&&ids.has(item.assetId)?{...item,dataUrl:origin+"/api/assets/"+item.assetId+"?token="+encodeURIComponent(shareToken)}:item);
  return gift;
}
async function route(request,env){
  const url=new URL(request.url),path=url.pathname.replace(/\/+$/,"")||"/";
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(request)});
  if(request.headers.has("Origin")&&!ORIGINS.has(request.headers.get("Origin")))return fail(request,403,"Origin không được phép.","ORIGIN_NOT_ALLOWED");
  if(path==="/health"&&request.method==="GET")return json(request,{ok:true,service:"giftlove-api",version:"1.0.0",region:"APAC"});
  if(path==="/api/instagram/oembed"&&request.method==="GET"){
    const parsed=instagram(url.searchParams.get("url")||"");
    if(!parsed)return fail(request,400,"URL Instagram không hợp lệ.","INVALID_INSTAGRAM_URL");
    if(parsed.type!=="post")return fail(request,422,"URL trang cá nhân chỉ hỗ trợ mở hồ sơ. Để nhúng nội dung, dán link bài viết, album hoặc Reel công khai.","POST_URL_REQUIRED");
    const endpoint=new URL("https://graph.facebook.com/v27.0/instagram_oembed");
    endpoint.searchParams.set("url",parsed.url);endpoint.searchParams.set("omitscript","true");endpoint.searchParams.set("maxwidth","658");
    const response=await fetch(endpoint,{headers:{Accept:"application/json"}}),payload=await response.json().catch(()=>({}));
    if(!response.ok||!payload.html)return fail(request,response.status===429?429:422,"Instagram không cung cấp nội dung nhúng. Bài viết có thể riêng tư, đã xóa hoặc bị giới hạn nhúng.","INSTAGRAM_EMBED_UNAVAILABLE");
    return json(request,{url:parsed.url,html:payload.html,provider:"Instagram"},200,{"Cache-Control":"public, max-age=3600"});
  }
  if(path==="/api/gifts"&&request.method==="POST"){
    const data=await bodyJson(request),id=token(12),editToken=token(32);
    await env.DB.prepare("INSERT INTO gifts (id,category,title,edit_token_hash) VALUES (?,?,?,?)")
      .bind(id,CATEGORIES.has(data.category)?data.category:"love",cleanText(data.title||"Món quà Giftlove",180),await hash(editToken)).run();
    return json(request,{giftId:id,editToken},201);
  }
  const assetMatch=path.match(/^\/api\/assets\/([A-Za-z0-9_-]{20,40})$/);
  if(assetMatch&&request.method==="GET"){
    const shareToken=url.searchParams.get("token")||"",row=await env.DB.prepare("SELECT a.object_key,a.mime_type,a.file_name,g.status,g.share_token_hash FROM gift_assets a JOIN gifts g ON g.id=a.gift_id WHERE a.asset_id=?").bind(assetMatch[1]).first();
    if(!row||row.status!=="published"||!(await equal(row.share_token_hash,await hash(shareToken))))return fail(request,404,"Tệp không tồn tại hoặc liên kết đã bị thu hồi.","ASSET_NOT_FOUND");
    const object=await env.ASSETS.get(row.object_key);if(!object)return fail(request,404,"Không tìm thấy tệp.","ASSET_NOT_FOUND");
    return new Response(object.body,{headers:{...cors(request),"Content-Type":row.mime_type,"Content-Length":String(object.size),"Content-Disposition":"inline; filename=\""+encodeURIComponent(row.file_name)+"\"","X-Content-Type-Options":"nosniff","Cache-Control":"public, max-age=3600"}});
  }
  const match=path.match(/^\/api\/gifts\/([A-Za-z0-9_-]{16})(?:\/(assets|publish|revoke))?$/);
  if(match){
    const id=match[1],action=match[2]||"";
    if(!action&&request.method==="PUT"){
      const data=await bodyJson(request);if(!(await owner(env,id,data.editToken)))return fail(request,403,"Không có quyền chỉnh sửa món quà.","EDITOR_ACCESS_DENIED");
      const gift=validateGift(data.gift),ids=gift.media.map(item=>item.assetId).filter(Boolean);
      if(ids.length){const found=await env.DB.prepare("SELECT COUNT(*) AS total FROM gift_assets WHERE gift_id=? AND asset_id IN ("+ids.map(() => "?").join(",")+")").bind(id,...ids).first();if(Number(found?.total||0)!==ids.length)return fail(request,400,"Tệp đính kèm không thuộc món quà này.","INVALID_ASSET_REFERENCE");}
      await env.DB.prepare("UPDATE gifts SET category=?,title=?,draft_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(gift.category,gift.title,JSON.stringify(gift),id).run();
      return json(request,{saved:true});
    }
    if(action==="assets"&&request.method==="POST"){
      const data=await bodyJson(request,MAX_ASSET*2);if(!(await owner(env,id,data.editToken)))return fail(request,403,"Không có quyền chỉnh sửa món quà.","EDITOR_ACCESS_DENIED");
      const mime=cleanText(data.mimeType,80).toLowerCase(),allowed=new Set(["image/jpeg","image/png","image/webp","image/gif","audio/mpeg","audio/mp4","audio/x-m4a","audio/wav","audio/ogg","audio/webm","video/mp4","video/webm","video/quicktime"]);
      if(!allowed.has(mime))return fail(request,415,"Định dạng tệp không được hỗ trợ.","UNSUPPORTED_MEDIA_TYPE");
      let bytes;try{bytes=decodeBase64(data.dataBase64||"");}catch{return fail(request,400,"Dữ liệu tệp không hợp lệ.","INVALID_FILE");}
      if(!bytes.length||bytes.length>MAX_ASSET||!mimeMatches(bytes,mime))return fail(request,413,"Tệp vượt 15 MB hoặc nội dung không khớp định dạng.","INVALID_FILE_CONTENT");
      const count=await env.DB.prepare("SELECT COUNT(*) AS total FROM gift_assets WHERE gift_id=?").bind(id).first();
      if(Number(count?.total||0)>=MAX_ASSETS)return fail(request,413,"Mỗi món quà tối đa 20 tệp.","ASSET_LIMIT_REACHED");
      const assetId=token(18),objectKey="gifts/"+id+"/"+assetId,fileName=cleanText(data.fileName||"gift-media",120).replace(/[\\/"\r\n]/g,"_");
      await env.ASSETS.put(objectKey,bytes,{httpMetadata:{contentType:mime}});
      await env.DB.prepare("INSERT INTO gift_assets (asset_id,gift_id,object_key,mime_type,file_name,byte_size) VALUES (?,?,?,?,?,?)").bind(assetId,id,objectKey,mime,fileName,bytes.length).run();
      return json(request,{assetId,size:bytes.length},201);
    }
    if(action==="publish"&&request.method==="POST"){
      const data=await bodyJson(request);if(!(await owner(env,id,data.editToken)))return fail(request,403,"Không có quyền xuất bản món quà.","EDITOR_ACCESS_DENIED");
      const current=await env.DB.prepare("SELECT draft_json,current_version FROM gifts WHERE id=?").bind(id).first(),gift=JSON.parse(current?.draft_json||"{}");
      if(!gift.recipientName||!gift.title)return fail(request,422,"Hãy hoàn thiện tên món quà và người nhận.","GIFT_INCOMPLETE");
      const shareToken=token(32),nextVersion=Number(current.current_version||0)+1;
      await env.DB.batch([
        env.DB.prepare("INSERT INTO gift_versions (gift_id,version,payload_json) VALUES (?,?,?)").bind(id,nextVersion,JSON.stringify(gift)),
        env.DB.prepare("UPDATE gifts SET status='published',share_token_hash=?,current_version=?,published_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(await hash(shareToken),nextVersion,id)
      ]);
      return json(request,{published:true,version:nextVersion,shareToken});
    }
    if(action==="revoke"&&request.method==="POST"){
      const data=await bodyJson(request);if(!(await owner(env,id,data.editToken)))return fail(request,403,"Không có quyền thu hồi món quà.","EDITOR_ACCESS_DENIED");
      await env.DB.prepare("UPDATE gifts SET status='revoked',share_token_hash=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
      return json(request,{revoked:true});
    }
  }
  const pub=path.match(/^\/api\/public\/([A-Za-z0-9_-]{30,64})$/);
  if(pub&&request.method==="GET"){const gift=await publishedGift(env,pub[1],url.origin);if(!gift)return fail(request,404,"Món quà không tồn tại hoặc đã bị thu hồi.","GIFT_NOT_FOUND");return json(request,{gift},200,{"Cache-Control":"public, max-age=60"});}
  return fail(request,404,"Không tìm thấy API.","NOT_FOUND");
}
export default {async fetch(request,env){try{return await route(request,env);}catch{return fail(request,500,"Dịch vụ gặp lỗi. Vui lòng thử lại.","INTERNAL_ERROR");}}};
