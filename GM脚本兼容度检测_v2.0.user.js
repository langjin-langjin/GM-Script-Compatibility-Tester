// ==UserScript==
// @name         GM 脚本兼容度检测
// @namespace    https://scriptcat.org/zh-CN/users/224033
// @version      2.0
// @description  悬浮弹窗快速自检 GM 接口可用性，识别 ALook 直装、X浏览器内置脚本。仅检测本脚本自身拿到的 GM 能力，无法侦查其他独立沙盒脚本
// @author       浪进_
// @match        *://*/*
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_addStyle
// @grant        GM_addElement
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_notification
// @grant        GM_openInTab
// @grant        GM_download
// @grant        GM_cookie
// @grant        GM_getResourceText
// @grant        GM_getResourceURL
// @grant        GM_log
// @license      MIT
// @run-at       document-end
// ==/UserScript==
(function(){
    const checkList = [
        {name:"GM_info", get:()=>GM_info},
        {name:"GM_getValue", get:()=>GM_getValue},
        {name:"GM_setValue", get:()=>GM_setValue},
        {name:"GM_deleteValue", get:()=>GM_deleteValue},
        {name:"GM_listValues", get:()=>GM_listValues},
        {name:"GM_addStyle", get:()=>GM_addStyle},
        {name:"GM_addElement", get:()=>GM_addElement},
        {name:"GM_registerMenuCommand", get:()=>GM_registerMenuCommand},
        {name:"GM_unregisterMenuCommand", get:()=>GM_unregisterMenuCommand},
        {name:"GM_xmlhttpRequest", get:()=>GM_xmlhttpRequest},
        {name:"GM_setClipboard", get:()=>GM_setClipboard},
        {name:"GM_notification", get:()=>GM_notification},
        {name:"GM_openInTab", get:()=>GM_openInTab},
        {name:"GM_download", get:()=>GM_download},
        {name:"GM_cookie", get:()=>GM_cookie},
        {name:"GM_getResourceText", get:()=>GM_getResourceText},
        {name:"GM_getResourceURL", get:()=>GM_getResourceURL},
        {name:"GM_log", get:()=>GM_log},
        {name:"GM", get:()=>globalThis.GM}
    ];

    let gmInfo;
    try {
        gmInfo = GM_info;
    } catch(e) {
        gmInfo = window.GM_info;
    }

    let sL = "未知 GM", sC = "#777";
    if(gmInfo){
        const handler = String(gmInfo.scriptHandler || gmInfo.name || "");
        if(handler.includes("X") || handler.includes("X浏览器")){
            sL="X浏览器内置脚本";
            sC="#0066bb";
        }else if(handler === "ALook_Fake_GM"){
            sL="ALook脚本直装助手(GM)";
            sC="#f00";
        }else{
            sL="其他 GM 脚本环境";
            sC="#0088cc";
        }
    }

    const okList = [];
    for(const item of checkList){
        let has = false;
        try{
            const val = item.get();
            if(val !== undefined) has = true;
        }catch{
            try{
                if(window[item.name] !== undefined) has = true;
            }catch{}
        }
        okList.push({n:item.name, ok:has});
    }

    const t = okList.length;
    const okCount = okList.filter(x=>x.ok).length;
    const r = (okCount / t * 100).toFixed(1);

    let st, sc;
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

    function appendBox(){
        if(document.body){
            document.body.appendChild(b);
            const totalMs = 5000;
            const start = Date.now();
            let pause = false;
            let rafId;

            function tick(){
                if(!pause && Date.now() - start >= totalMs){
                    b.remove();
                    return;
                }
                rafId = requestAnimationFrame(tick);
            }
            rafId = requestAnimationFrame(tick);

            b.onclick = () => {
                cancelAnimationFrame(rafId);
                b.remove();
            };
            b.onmouseenter = () => pause = true;
            b.onmouseleave = () => pause = false;
        }else{
            setTimeout(appendBox, 80);
        }
    }
    appendBox();
})();
