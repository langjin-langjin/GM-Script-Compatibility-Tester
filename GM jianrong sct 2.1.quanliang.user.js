// ==UserScript==
// @name         GM 脚本兼容度检测
// @namespace    https://scriptcat.org/zh-CN/users/224033
// @version      2.1.quanliang
// @description  悬浮弹窗快速自检 GM 接口可用性，分组排序：通用基础、新版标准、TM特有、小众实验接口。附带接口简易说明 + 来源区分（沙盒 / window全局）。仅检测本脚本自身拿到的 GM 能力，无法侦查其他独立沙盒脚本。补齐全部grant适配X沙盒、兼容Alook直装助手，UA+GM_info交叉校验，修复X/360极速误识别Alook的bug。
// @author       浪进_
// @match        *://*/*
// @license      MIT
// @homepageURL  https://scriptcat.org/zh-CN/users/224033
// @homepageURL  https://greasyfork.org/zh-CN/users/1673002-%E6%B5%AA%E8%BF%9B
// @homepageURL  https://github.com/langjin-langjin/GM-Script-Compatibility-Tester
// @grant        GM_info
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_listValues
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// @grant        GM_setClipboard
// @grant        GM_notification
// @grant        GM_openInTab
// @grant        GM_download
// @grant        GM_getResourceText
// @grant        GM_getResourceURL
// @grant        GM_log
// @grant        unsafeWindow
// @grant        GM_addElement
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// @grant        GM_cookie
// @grant        GM
// @grant        GM_getValues
// @grant        GM_setValues
// @grant        GM_deleteValues
// @grant        GM_addValueChangeListener
// @grant        GM_removeValueChangeListener
// @grant        GM_fetch
// @grant        GM_getTab
// @grant        GM_saveTab
// @grant        GM_getTabs
// @grant        GM_webRequest
// @grant        GM_mcp
// @grant        GM_audio
// ==/UserScript==
(function(){
    function checkItem(getLocal, winName, desc){
        let inSandbox = false;
        let inWindow = false;
        try {
            inSandbox = typeof getLocal() !== "undefined";
        } catch {}
        try {
            inWindow = typeof window[winName] !== "undefined";
        } catch {}
        const ok = inSandbox || inWindow;
        let tag = "";
        if (ok) {
            tag = inSandbox ? "(沙盒)" : "(window)";
        }
        return { ok, tag, name: winName, desc };
    }

    const list = [
        // 通用基础
        checkItem(()=>GM_info, "GM_info", "脚本元信息，版本、管理器名称"),
        checkItem(()=>GM_getValue, "GM_getValue", "读取脚本本地存储"),
        checkItem(()=>GM_setValue, "GM_setValue", "写入脚本本地存储"),
        checkItem(()=>GM_deleteValue, "GM_deleteValue", "删除存储项"),
        checkItem(()=>GM_listValues, "GM_listValues", "列出全部存储key"),
        checkItem(()=>GM_addStyle, "GM_addStyle", "注入CSS样式"),
        checkItem(()=>GM_xmlhttpRequest, "GM_xmlhttpRequest", "跨域网络请求"),
        checkItem(()=>GM_setClipboard, "GM_setClipboard", "写入剪贴板"),
        checkItem(()=>GM_notification, "GM_notification", "浏览器通知弹窗"),
        checkItem(()=>GM_openInTab, "GM_openInTab", "新建标签页打开链接"),
        checkItem(()=>GM_download, "GM_download", "文件下载"),
        checkItem(()=>GM_getResourceText, "GM_getResourceText", "读取@resource文本资源"),
        checkItem(()=>GM_getResourceURL, "GM_getResourceURL", "获取资源base64链接"),
        checkItem(()=>GM_log, "GM_log", "输出调试日志"),
        checkItem(()=>unsafeWindow, "unsafeWindow", "拿到页面原始window，绕过沙盒隔离"),

        // 新版标准
        checkItem(()=>GM_addElement, "GM_addElement", "注入DOM元素（新版标准）"),
        checkItem(()=>GM_registerMenuCommand, "GM_registerMenuCommand", "注册脚本菜单按钮"),
        checkItem(()=>GM_unregisterMenuCommand, "GM_unregisterMenuCommand", "注销菜单"),
        checkItem(()=>GM_cookie, "GM_cookie", "读写Cookie（受限制多）"),
        checkItem(()=>GM, "GM", "GM命名空间对象（新版统一入口）"),
        checkItem(()=>GM_getValues, "GM_getValues", "批量读取存储（新版）"),
        checkItem(()=>GM_setValues, "GM_setValues", "批量写入存储（新版）"),
        checkItem(()=>GM_deleteValues, "GM_deleteValues", "批量删除存储（新版）"),
        checkItem(()=>GM_addValueChangeListener, "GM_addValueChangeListener", "监听存储值变更"),
        checkItem(()=>GM_removeValueChangeListener, "GM_removeValueChangeListener", "移除存储变更监听器"),
        checkItem(()=>GM_fetch, "GM_fetch", "新版跨域fetch，非通用"),

        // TM特有
        checkItem(()=>GM_getTab, "GM_getTab", "获取标签对象（TM特有）"),
        checkItem(()=>GM_saveTab, "GM_saveTab", "保存标签状态（TM特有）"),
        checkItem(()=>GM_getTabs, "GM_getTabs", "批量获取标签（TM特有）"),
        checkItem(()=>GM_webRequest, "GM_webRequest", "拦截网络请求（TM）"),

        // 小众实验
        checkItem(()=>GM_mcp, "GM_mcp", "VM MCP扩展接口"),
        checkItem(()=>GM_audio, "GM_audio", "音频控制系列（新版TM）"),
    ];

    let envName = "未知 GM";
    let envColor = "#777";
    let gmInfo;
    try {
        gmInfo = GM_info;
    } catch {
        gmInfo = window.GM_info;
    }
    const ua = navigator.userAgent.toLowerCase();
    const hasXBrowserUA = ua.includes("xbrowser");
    const has360SpeedUA = ua.includes("360") && ua.includes("speed");
    const hasAlookUA = ua.includes("alook");

    if(gmInfo){
        const handler = (gmInfo.scriptHandler || "").toLowerCase();
        const fullText = JSON.stringify(gmInfo).toLowerCase();

        // 交叉校验：GM特征 + UA一致才命中
        if( (handler.includes("xbrowser") || fullText.includes("xbrowser")) && hasXBrowserUA ){
            envName = "X浏览器内置脚本";
            envColor = "#0088cc";
        }else if( fullText.includes("360") && fullText.includes("极速") && has360SpeedUA ){
            envName = "360极速浏览器内置脚本";
            envColor = "#2b89e4";
        }else if( (handler === "alook_fake_gm" || fullText.includes("alook")) && hasAlookUA ){
            envName = "Alook 脚本直装助手";
            envColor = "#f00";
        }else if(fullText.includes("scriptcat")){
            envName = "脚本猫 ScriptCat";
            envColor = "#00b42a";
        }else if(handler.includes("tampermonkey")){
            envName = "Tampermonkey 篡改猴";
            envColor = "#4285f4";
        }else if(handler.includes("violentmonkey")){
            envName = "Violentmonkey 暴力猴";
            envColor = "#8855ff";
        }else if(handler.includes("greasemonkey")){
            envName = "Greasemonkey";
            envColor = "#666";
        }else if( (handler.includes("alook") || fullText.includes("alook")) && !hasAlookUA ){
            envName = "GM模拟Alook兼容层";
            envColor = "#aa5500";
        }else{
            envName = "其他 GM 脚本环境";
            envColor = "#0088cc";
        }
    }

    const total = list.length;
    const okCount = list.filter(i=>i.ok).length;
    const percent = (okCount / total * 100).toFixed(1);

    let statusText, statusColor;
    if(!gmInfo){
        statusText = "❌ 当前页面无 GM 环境";
        statusColor = "#dd2222";
    }else if(okCount === total){
        statusText = "✅ GM 环境完整";
        statusColor = "#229922";
    }else{
        statusText = "⚠️ GM 环境部分缺失";
        statusColor = "#cc9900";
    }
    const pageFlag = window !== window.top ? "🔴 内嵌iframe页面" : "🟢 主页面";
    const url = location.href;

    const box = document.createElement("div");
    box.style.cssText = "position:fixed;z-index:9999999;top:10px;right:10px;width:380px;max-width:calc(100vw - 20px);background:#fff;color:#222;border:1px solid #888;padding:8px;font-size:12px;line-height:1.4;border-radius:8px;max-height:85vh;overflow-y:auto;box-sizing:border-box;";
    let html = `<div style="text-align:center;font-size:1.2em;font-weight:bold;margin-bottom:4px;">GM 脚本兼容度检测</div>
<div style="text-align:center;font-size:1.2em;color:${statusColor};margin:2px 0;">${statusText}</div>
<div style="text-align:center;margin-bottom:4px;">API总数：${total}｜可用：${okCount}｜兼容度：<b>${percent}%</b></div>`;
    if(gmInfo){
        html += `<div style="text-align:center;color:${envColor};font-size:1.1em;margin-bottom:4px;">来源：${envName}</div>`;
    }
    html += `<div style="text-align:center;margin-bottom:4px;">${pageFlag}</div>
<div style="font-size:10px;color:#555;word-break:break-all;margin-bottom:6px;">${url}</div>
<hr style="margin:4px 0;">`;
    for(const item of list){
        html += `<div style="color:${item.ok?"#228822":"#888"};margin:2px 0;">${item.ok?"✅":"❌"} ${item.name} ${item.tag} <span style="color:#666;font-size:10px;">//${item.desc}</span></div>`;
    }
    html += `<hr style="margin:6px 0;">
<div style="text-align:center;font-size:10px;color:#666;line-height:1.5;">
⚠️ 仅判断变量是否存在，不等于调用一定成功<br>
(沙盒) = 脚本隔离域注入；(window) = 全局挂载<br>
分组顺序：通用基础 → 新版标准 → TM特有 → 小众实验接口<br>
识别逻辑：UA + GM_info 交叉校验，规避兼容模拟串误判
</div>
<div style="text-align:center;color:#666;margin-top:4px;font-size:12px;">点框关闭｜鼠标悬停暂停倒计时</div>`;
    box.innerHTML = html;
    document.body.appendChild(box);

    // rAF + 时间戳稳定5秒计时
    const DURATION = 5000;
    let startTs = Date.now();
    let pause = false;
    let rafId;
    function tick(){
        if(pause){
            rafId = requestAnimationFrame(tick);
            return;
        }
        if(Date.now() - startTs >= DURATION){
            box.remove();
            return;
        }
        rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    box.onclick = ()=>{
        cancelAnimationFrame(rafId);
        box.remove();
    };
    box.onmouseenter = ()=> pause = true;
    box.onmouseleave = ()=>{
        pause = false;
        startTs = Date.now();
    };
})();
