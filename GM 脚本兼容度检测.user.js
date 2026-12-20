// ==UserScript==
// @name GM 脚本兼容度检测
// @namespace https://scriptcat.org/zh-CN/users/224033
// @version 1.9
// @description 悬浮弹窗检测 GM 接口可用性，区分 ALook 脚本直装环境；仅代表本脚本自身拿到的 GM 能力，无法侦查其他独立沙盒脚本
// @author 浪进_
// @match *://*/*
// @grant GM_info
// @license MIT
// ==/UserScript==
(function(){
const l=["GM_info","GM_getValue","GM_setValue","GM_deleteValue","GM_listValues","GM_addStyle","GM_addElement","GM_registerMenuCommand","GM_unregisterMenuCommand","GM_xmlhttpRequest","GM_setClipboard","GM_notification","GM_openInTab","GM_download","GM_cookie","GM_getResourceText","GM_getResourceURL","GM","GM_log"];

let sL="未知 GM",sC="#777";
let gmInfo;
let isAlookEnv = false;

// 优先沙盒内部，再兜底 window
try {
  gmInfo = GM_info;
} catch(e) {
  gmInfo = window.GM_info;
}

if(gmInfo){
  if(gmInfo.scriptHandler === "ALook_Fake_GM"){
    isAlookEnv = true;
    sL="ALook脚本直装助手(GM)";
    sC="#f00";
  }else{
    sL="其他 GM 脚本环境";
    sC="#0088cc";
  }
}

const okList = [];
for(const name of l){
  let has = false;
  try{
    if(typeof this[name] !== "undefined") has = true;
    else if(typeof window[name] !== "undefined") has = true;
  }catch{}
  okList.push({n:name,ok:has});
}
const t = okList.length;
const okCount = okList.filter(x=>x.ok).length;
const r = (okCount/t*100).toFixed(1);

let st,sc;
if(!gmInfo){
  st="❌ 当前页面无 GM 环境";
  sc="#dd2222";
}else if(okCount === t){
  st="✅ GM 环境完整";
  sc="#229922";
}else{
  st="⚠️ GM 环境部分缺失";
  sc="#cc9900";
}

const p = window !== window.top ? "🔴 内嵌iframe页面" : "🟢 主页面";
const u = location.href;

const b = document.createElement("div");
b.style.cssText="position:fixed;z-index:9999999;top:10px;right:10px;width:290px;max-width:calc(100vw - 20px);background:#fff;color:#222;border:1px solid #888;padding:6px;font-size:13px;line-height:1.333;border-radius:8px;max-height:80vh;overflow-y:auto;box-sizing:border-box;";
let h=`<div style="text-align:center;font-size:1.2em;font-weight:bold;">GM 脚本兼容度检测</div>
<div style="text-align:center;font-size:1.2em;color:${sc};margin:2px 0 3px 0;">${st}</div>
<div style="text-align:center;margin-bottom:2px;">API总数：${t}｜可用：${okCount}｜兼容度：<b>${r}%</b></div>`;
if(gmInfo){
  h += `<div style="text-align:center;color:${sC};font-size:1.3em;margin-bottom:2px;">来源：${sL}</div>`;
}
h += `<div style="text-align:center;font-size:12px;margin-bottom:2px;">${p}</div>
<div style="font-size:11px;color:#444;word-break:break-all;margin-bottom:4px;">${u}</div>
<hr style="margin:2px 0;">`;
for(const x of okList){
  h += `<div style="text-align:left;color:${x.ok?"#228822":"#888"};">${x.ok?"✅":"❌"} ${x.n}</div>`;
}
h += `<hr style="margin:2px 0;">
<div style="text-align:center;font-size:11px;color:#666;">⚠️ 兼容度仅为 API 存在性判断，不保证功能正常</div>
<div style="text-align:center;color:#666;margin-top:2px;font-size:13px;">点框关闭｜鼠标悬停暂停倒计时</div>`;
b.innerHTML=h;

let tmr = setTimeout(()=>b.remove(),5000);
b.onclick = ()=>{clearTimeout(tmr);b.remove();};
b.onmouseenter = ()=>clearTimeout(tmr);
b.onmouseleave = ()=>tmr = setTimeout(()=>b.remove(),5000);
document.body.appendChild(b);
})();
