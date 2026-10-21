(function(){(()=>{const F={theme:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/><circle cx="12" cy="12" r="4"/><path d="M12 2a10 10 0 0 0 10 10" fill="currentColor" opacity="0.3"/></svg>',settings:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',minimize:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>',maximize:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',dock:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/><path d="m10 9-3 3 3 3"/></svg>',float:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',parse:'<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',clear:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',copy:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',check:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',user:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',phone:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',orderCode:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="15" y1="3" x2="15" y2="21"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/></svg>',fee:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',address:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',package:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',fill:'<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',save:'<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>',apiWaiting:'<svg class="spinner-loading" xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>',apiWarning:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',apiOk:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',apiUnknown:'<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',warn:'<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'},gt=340;function qt(){if(typeof document>"u")return null;const i=document.getElementById("vnpost-autofill-shadow-host");return i&&i.shadowRoot?i.shadowRoot:document}function b(i){const a=qt();return a&&a.getElementById?a.getElementById(i):null}function de(i){return String(i??"").replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a])}function ft(i){if(typeof i=="string"){const a=i.toLowerCase();return a.includes("vnpost")?{id:"vnpost",title:"VNPost",themeColor:"#0056b3"}:a.includes("jt")?{id:"jt",title:"J&T Express",themeColor:"#e11d48"}:{id:a,title:a.toUpperCase(),themeColor:"#4f46e5"}}return i||{id:"vnpost",title:"VNPost",themeColor:"#0056b3"}}function zt(i){return i?String(i).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").replace(/\s+/g,"").trim():""}function rn(){try{if((typeof localStorage<"u"?localStorage.getItem("antigravity_ui_theme"):null)==="dark")return"dark"}catch{}return"light"}function Lt(i){i&&(rn()==="dark"?i.classList.remove("light-mode"):i.classList.add("light-mode"))}function It(i){const a=i?"light":"dark";try{typeof localStorage<"u"&&localStorage.setItem("antigravity_ui_theme",a)}catch{}let r=!1;try{r=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(r&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.set({antigravity_ui_theme:a})}catch{}}const Ue={get(i,a){try{let p=!1;try{p=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(p&&chrome.storage&&chrome.storage.local){chrome.storage.local.get(i,E=>{chrome.runtime&&chrome.runtime.lastError,a(E||{})});return}}catch{}const r={};i.forEach(p=>{try{const E=typeof localStorage<"u"?localStorage.getItem(p):null;r[p]=E?JSON.parse(E):void 0}catch{r[p]=void 0}}),a(r)},set(i){try{let a=!1;try{a=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(a&&chrome.storage&&chrome.storage.local){chrome.storage.local.set(i,()=>{chrome.runtime&&chrome.runtime.lastError});return}}catch{}typeof localStorage>"u"||Object.entries(i).forEach(([a,r])=>{try{localStorage.setItem(a,JSON.stringify(r))}catch{}})}};function Ft(i,a){i&&i.classList.toggle("is-visible",!!a)}function mt(i){if(typeof document>"u"||!document.body)return;const a=document.body,r="vnpost-dock-page-offset-style";let p=document.getElementById(r);if(i){a.dataset.vnpostDockOffsetActive!=="true"&&(a.dataset.vnpostDockOriginalPaddingRight=a.style.paddingRight||"",a.dataset.vnpostDockOriginalTransition=a.style.transition||"");const E=parseFloat(window.getComputedStyle(a).paddingRight||"0")||0,h=a.dataset.vnpostDockOffsetActive==="true"?Math.max(0,E-gt):E;a.style.paddingRight=`${h+gt}px`,a.style.transition||(a.style.transition="padding-right 280ms cubic-bezier(0.4, 0, 0.2, 1)"),a.dataset.vnpostDockOffsetActive="true",p||(p=document.createElement("style"),p.id=r,(document.head||document.documentElement).appendChild(p)),p.textContent=`
        /* Đẩy các thanh công cụ / nút bấm cố định ở đáy trang của VNPost & J&T sang trái khi panel đang ghim */
        .ant-pro-footer-bar,
        .ant-pro-footer-bar-dom,
        .ant-pro-footer-toolbar,
        div[class*="ant-pro-footer-bar"],
        div[class*="ant-pro-footer-toolbar"],
        .fixed-bottom-container,
        div[class*="fixed-bottom-container"],
        .fixed-bottom,
        div[class*="fixed-bottom"],
        .footer-btn,
        div[class*="footer-btn"],
        .page-footer,
        .create-order-footer,
        .order-create-footer,
        .bottom-action-bar,
        .action-bar-fixed,
        .action-bar,
        .order-footer,
        .ant-layout-footer,
        .el-footer,
        footer[class*="fixed" i],
        footer[style*="fixed"],
        div[class*="footer" i][class*="fixed" i],
        div[class*="bottom" i][class*="fixed" i],
        div[class*="footer" i][style*="fixed"],
        div[class*="bottom" i][style*="fixed"],
        div[style*="position: fixed"][style*="bottom: 0"],
        div[style*="position:fixed"][style*="bottom:0"],
        div[style*="position: fixed"][style*="bottom:0"] {
          right: ${gt}px !important;
          width: auto !important;
          max-width: calc(100vw - ${gt}px) !important;
          box-sizing: border-box !important;
          transition: right 280ms cubic-bezier(0.4, 0, 0.2, 1), max-width 280ms cubic-bezier(0.4, 0, 0.2, 1), width 280ms cubic-bezier(0.4, 0, 0.2, 1) !important;
        }

        /* Đảm bảo flex container bên trong các thanh footer không bị tràn */
        .ant-pro-footer-bar-right,
        .ant-pro-footer-bar > div,
        .fixed-bottom-container > div {
          padding-right: 12px !important;
          box-sizing: border-box !important;
        }
      `;return}a.dataset.vnpostDockOffsetActive==="true"&&(a.style.paddingRight=a.dataset.vnpostDockOriginalPaddingRight||"",a.style.transition=a.dataset.vnpostDockOriginalTransition||"",delete a.dataset.vnpostDockOffsetActive,delete a.dataset.vnpostDockOriginalPaddingRight,delete a.dataset.vnpostDockOriginalTransition),p&&p.remove()}function yt(i,a,r,p,E={}){const h=p==="floating"?"floating":"docked",S=b("vnpost-btn-minimize");if(h==="docked"){i.classList.remove("panel-floating","minimized"),i.classList.add("panel-docked"),i.classList.toggle("collapsed",!!E.collapsed),i.style.top="",i.style.left="",i.style.right="",i.style.bottom="",Ft(a,E.collapsed),mt(!E.collapsed),r&&(r.innerHTML=F.float,r.title="Thả nổi panel"),S&&(S.innerHTML=F.minimize,S.title="Thu vào mép phải");return}i.classList.remove("panel-docked","collapsed"),i.classList.add("panel-floating"),Ft(a,!1),mt(!1),r&&(r.innerHTML=F.dock,r.title="Ghim panel vào mép phải"),S&&(S.innerHTML=i.classList.contains("minimized")?F.maximize:F.minimize,S.title="Thu nhỏ panel");const L=E.position||{},B=Number(L.top),f=Number(L.left);Number.isFinite(B)&&Number.isFinite(f)?(i.style.top=`${Math.max(0,B)}px`,i.style.left=`${Math.max(0,f)}px`,i.style.right="auto",i.style.bottom="auto"):(i.style.top="20px",i.style.right="20px",i.style.left="auto",i.style.bottom="auto")}function jt(i,a,r,p,E,h,S,L){var $,q,l,d;try{let ct=function(){if(we&&(we.classList.toggle("is-collapsed",ge),xe&&(xe.textContent=ge?"▼":"▲",xe.title=ge?"Mở rộng hàng đợi":"Thu gọn hàng đợi"),Ne))if(ge&&Y.length>0){const e=Y[ae],t=(e==null?void 0:e.name)||"Khách lẻ",o=e!=null&&e.phone?` (${e.phone})`:"";Ne.textContent=`· Đơn ${ae+1}: ${t}${o}`,Ne.style.display="inline-block"}else Ne.style.display="none"},pt=function(){if(!Y.length)return;const e=Y[ae];if(e){if(se&&(se.textContent=`Đơn ${ae+1}/${Y.length}`),vt){const t=e.name||"Khách lẻ",o=e.phone||"",s=Number(e.codAmount||e.cod_amount||e.cod)||0,u=s>0?` · COD ${s.toLocaleString("vi-VN")}đ`:"";vt.textContent=`${t} (${o})${u}`}Le&&(Le.disabled=ae<=0),nt&&(nt.disabled=ae>=Y.length-1),ct()}},Xe=function(){if(!Y.length)return;const e=Y[ae];e&&(globalThis.parsedDataStore={savedOrderId:e.id,name:e.name||"",phone:e.phone||"",address:e.address||"",orderCode:e.orderCode||e.order_code||"",codAmount:Number(e.codAmount||e.cod_amount||e.cod)||0,goodsName:e.goodsName||e.goods_name||e.productItem||e.defaultGoodsName||"",weightGrams:Number(e.weightGrams||e.weight)||200,notes:e.notes||"",collectFee:!!(e.collectFee||e.collect_fee),rawAddress:e.rawAddress||e.address||"",ward:e.ward||"",district:e.district||"",province:e.province||""},z&&(z.value=e.rawText||`${e.name||""} ${e.phone||""} ${e.address||""}`),typeof Ye=="function"&&Ye(globalThis.parsedDataStore),showVnpostToast(`📥 Đã nạp đơn ${ae+1}/${Y.length}: ${e.name||"Khách"}`,"info"))},Dt=function(){nn=null,St&&(St.src=""),_t&&(_t.textContent=""),kt&&(kt.style.display="none"),je&&(je.style.display="none")};var B=ct,f=pt,k=Xe,T=Dt;if(typeof document>"u")return;const _=ft(i);let A=document.getElementById("vnpost-autofill-shadow-host");const y=A?b("vnpost-autofill-panel"):null;if(y)if(y.dataset&&y.dataset.panelType==="login")y.remove();else return;if(!document.body)return;A||(A=document.createElement("div"),A.id="vnpost-autofill-shadow-host",document.body.appendChild(A));const n=A.shadowRoot||A.attachShadow({mode:"open"}),P=n.querySelector("#vnpost-autofill-panel");P&&P.remove();const g=n.querySelector("#vnpost-dock-toggle-tab");if(g&&g.remove(),!n.querySelector("#vnpost-shadow-style")){const e=document.createElement("style");e.id="vnpost-shadow-style",e.textContent=typeof PANEL_CSS<"u"?PANEL_CSS:"",n.appendChild(e)}const c=document.createElement("div");c.id="vnpost-autofill-panel",c.dataset.panelType="input",Lt(c);let oe=!1;try{oe=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(oe&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.get(["antigravity_ui_theme"],e=>{if(!chrome.runtime.lastError){if(e&&e.antigravity_ui_theme==="dark"){c.classList.remove("light-mode");try{localStorage.setItem("antigravity_ui_theme","dark")}catch{}}else if(e&&e.antigravity_ui_theme==="light"){c.classList.add("light-mode");try{localStorage.setItem("antigravity_ui_theme","light")}catch{}}}})}catch{}const ne=_.themeColor||(_.id==="vnpost"?"#0056b3":"#4f46e5");c.style.setProperty("--theme-color",ne);const pe=_.id==="vnpost",M=pe?"display: inline-flex; background-color: #10b981;":"display: none;",Q=pe?"display: none;":"display: inline-flex; background-color: #e11d48;";let he="v1";try{let e=!1;try{e=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.getManifest}catch{}e&&(he="v"+(chrome.runtime.getManifest().version||"1"))}catch{}c.innerHTML=`
        <div class="minimized-icon">${F.parse}</div>
        
        <!-- HEADER TOPBAR -->
        <div id="vnpost-panel-header">
          <div class="vnpost-header-main">
            <div class="vnpost-brand-group">
              <span class="brand-live-dot" title="Sẵn sàng hoạt động"></span>
              <span id="vnpost-panel-header-text" class="brand-title"></span>
              <span id="vnpost-panel-version-badge" class="panel-version-badge" title="Phiên bản Auto Fill Order">${he}</span>
            </div>
            <div class="vnpost-header-controls">
              <span id="vnpost-api-status" title="Kiểm tra kết nối..." class="api-status-badge">${F.apiWaiting}</span>
              <button id="vnpost-btn-toggle-draft-queue" class="panel-header-btn" title="Bật / Tắt Hàng đợi đơn nháp" style="position:relative;">📥<span id="header-draft-count-badge" class="header-draft-badge" style="display:none;">0</span></button>
              <button id="vnpost-btn-dock-toggle" title="Thả nổi / Ghim panel">${F.float}</button>
              <button id="vnpost-btn-theme" title="Chuyển chế độ Sáng / Tối">${F.theme}</button>
              <button id="vnpost-btn-settings" title="Cài đặt & Quản lý">${F.settings}</button>
              <button id="vnpost-btn-minimize" title="Thu nhỏ">${F.minimize}</button>
            </div>
          </div>
          <div class="panel-context-strip" aria-label="Ngữ cảnh lên đơn">
            <div class="panel-context-shop">🏪 <span id="panel-shop-name" class="panel-context-value context-missing">Chưa chọn Shop</span></div>
            <button id="panel-account-trigger" class="panel-account-trigger" type="button" aria-expanded="false" aria-haspopup="menu">
              👤 <span id="panel-user-account" class="panel-context-value context-missing">Chưa xác định</span>
              <span class="context-separator">·</span>
              <span id="panel-carrier-account" class="panel-context-value context-missing">Chưa nhận diện</span>
            </button>
            <div id="panel-account-menu" class="panel-account-menu" role="menu" hidden>
              <strong id="panel-menu-user">---</strong><span id="panel-menu-carrier">---</span>
              <hr><span id="panel-menu-shop">---</span><span>${_.title||""}</span>
              <hr><div class="panel-menu-version-row" style="font-size:11px; color:#94a3b8; padding:3px 8px; font-weight:600; display:flex; justify-content:space-between; align-items:center;">
                <span>Phiên bản:</span>
                <span class="menu-version-badge" style="color:#38bdf8; font-weight:700;">${he}</span>
              </div><hr>
              <button id="panel-menu-settings" type="button" role="menuitem">⚙ Cài đặt</button>
              <button id="panel-menu-logout" type="button" role="menuitem">⇥ Đăng xuất</button>
            </div>
          </div>
        </div>

        <div id="vnpost-panel-body">
          <!-- HÀNG ĐỢI ĐƠN NHÁP (DRAFT QUEUE NAVIGATOR) -->
          <div id="vnpost-draft-queue" class="draft-queue-container" style="display:none;">
            <div class="draft-queue-header">
              <div class="draft-queue-title-group">
                <span class="draft-queue-icon">📥</span>
                <span class="draft-queue-title">Hàng Đợi Đơn Nháp</span>
                <span id="draft-queue-badge" class="draft-queue-badge">0 đơn</span>
                <span id="draft-queue-mini-summary" class="draft-queue-mini-summary" style="display:none;"></span>
              </div>
              <div class="draft-queue-header-actions">
                <button id="btn-draft-queue-toggle-collapse" class="draft-queue-btn-collapse" type="button" title="Thu gọn / Mở rộng hàng đợi">▲</button>
                <button id="btn-draft-queue-clear" class="draft-queue-close" type="button" title="Ẩn / Tắt hàng đợi này">✕</button>
              </div>
            </div>
            <div class="draft-queue-body">
              <div class="draft-queue-nav">
                <button id="btn-draft-prev" class="draft-nav-btn" title="Đơn trước">◀</button>
                <div class="draft-current-info">
                  <div id="draft-current-index" class="draft-index-text">Đơn 1/1</div>
                  <div id="draft-current-summary" class="draft-summary-text">---</div>
                </div>
                <button id="btn-draft-next" class="draft-nav-btn" title="Đơn kế tiếp">▶</button>
              </div>
              <div class="draft-queue-actions-container">
                <div class="draft-queue-primary-row">
                  <button id="btn-draft-load" class="btn-draft-action-primary" title="Nạp đơn này vào bảng kiểm tra">
                    ⚡ <span>Nạp Vào Bảng</span>
                  </button>
                  <button id="btn-draft-fill-next" class="btn-draft-action-success" title="Điền vào form bưu điện và tự chuyển sang đơn kế tiếp">
                    ⏩ <span>Điền & Đơn Tiếp</span>
                  </button>
                </div>
                <div class="draft-queue-secondary-row">
                  <button id="btn-draft-delete" class="btn-draft-action-ghost-danger" title="Xóa đơn này khỏi hàng đợi nháp">
                    🗑️ <span>Xóa đơn này</span>
                  </button>
                  <button id="btn-draft-clear-all" class="btn-draft-action-ghost-warning" title="Dọn sạch toàn bộ các đơn nháp trong hàng đợi">
                    🧹 <span>Xóa tất cả</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div id="source-order-card" class="input-card" aria-expanded="true">
            <div class="input-card-header">
              <span id="source-card-title" class="input-card-title">📝 Nội dung đơn hàng</span>
              <div class="source-card-header-actions">
                <span id="source-dirty-badge" class="source-dirty-badge" style="display:none;">● Đã thay đổi</span>
                <span class="input-kbd-shortcut" title="Phím tắt tách nhanh">Ctrl + ↵</span>
                <button id="btn-edit-source" class="source-edit-btn" type="button" style="display:none;" title="Mở nội dung gốc để chỉnh sửa">✎ Sửa</button>
              </div>
            </div>
            <div id="source-expanded-content">
              <!-- KHUNG XEM TRƯỚC ẢNH KHI DÁN (Ctrl+V) HOẶC KÉO THẢ VÀO Ô NHẬP LIỆU -->
              <div id="panel-image-paste-preview" class="panel-image-paste-preview" style="display:none;">
                <div class="image-preview-thumb-wrap">
                  <img id="panel-pasted-img" src="" alt="Ảnh đơn hàng đã dán" />
                  <div class="image-preview-meta">
                    <span class="image-preview-badge">📷 Ảnh đơn hàng</span>
                    <span id="panel-pasted-img-info" class="image-preview-info"></span>
                  </div>
                  <button id="btn-remove-pasted-img" class="btn-remove-pasted-img" type="button" title="Gỡ ảnh">✕</button>
                </div>
                <div id="panel-image-ocr-status" class="panel-image-ocr-status" style="display:none;">
                  <span class="spinner-inline">⏳</span> <span id="panel-image-ocr-status-text">Đang nhận diện đơn qua Gemini Vision...</span>
                </div>
              </div>
              <textarea id="rawOrderText" rows="3" placeholder="Dán văn bản hoặc DÁN ẢNH (Ctrl+V) / Kéo thả ảnh đơn hàng vào đây...&#10;(Hỗ trợ ảnh chụp màn hình Zalo, Facebook, hóa đơn, bưu gửi)"></textarea>
              <div id="source-dirty-message" class="source-dirty-message" style="display:none;">Nội dung nguồn đã thay đổi. Kết quả bên dưới chưa được cập nhật.</div>
              <div class="input-card-actions">
                <button id="btnParseOrder" class="btn-parse-primary">
                  ${F.parse} <span>Tách Đơn Tự Động</span>
                </button>
                <button id="btnClearOrder" class="btn-clear-secondary">
                  ${F.clear} <span>Xóa</span>
                </button>
              </div>
            </div>
            <button id="source-collapsed-preview" class="source-collapsed-preview" type="button" style="display:none;" aria-label="Mở nội dung đơn hàng gốc để đối chiếu và chỉnh sửa">
              <span id="source-preview-primary" class="source-preview-primary">Nội dung đơn hàng gốc</span>
              <span id="source-preview-address" class="source-preview-address">---</span>
              <span class="source-preview-hint"><span>Bấm để chỉnh sửa nội dung thô</span><span aria-hidden="true">→</span></span>
            </button>
          </div>

          <div id="panel-empty-state" class="panel-empty-state">
            <strong>Chưa có đơn hàng</strong>
            <span>Dán nội dung đơn hàng ở trên để bắt đầu xử lý.</span>
          </div>

          <!-- CẢNH BÁO TRÙNG ĐƠN TRONG NGÀY -->
          <div id="panel-duplicate-alert" class="panel-duplicate-alert" style="display:none;" role="alert">
            <div class="duplicate-alert-header">
              <span id="panel-duplicate-title" class="duplicate-alert-title">
                <svg class="duplicate-alert-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                <span>ĐƠN ĐÃ LÊN TRONG NGÀY</span>
              </span>
              <span class="duplicate-alert-header-right">
                <span id="panel-duplicate-time" class="duplicate-alert-time">Hôm nay</span>
                <button type="button" id="btn-close-duplicate-alert" class="duplicate-alert-close" title="Đóng cảnh báo trùng đơn">✕</button>
              </span>
            </div>
            <div id="panel-duplicate-message" class="duplicate-alert-message"></div>
            <div id="panel-duplicate-details" class="duplicate-alert-details"></div>
          </div>

          <div id="panel-validation-error" class="panel-validation-error" hidden>
            <strong>⚠ CẦN KIỂM TRA</strong>
            <div id="panel-validation-checklist"></div>
            <p id="panel-validation-message"></p>
            <button id="panel-fix-information" type="button">Sửa thông tin</button>
          </div>

          <!-- REVIEW BENTO PANEL (V2 DECISION-FIRST) -->
          <div id="review-panel">
            <div class="review-header-v2">
              <span class="review-section-title">⚡ Dữ liệu đã bóc tách</span>
              <span id="rev-ai-confidence" class="ai-confidence-badge" style="display:none;"></span>
              <span class="review-edit-badge">✏️ Bấm để sửa nhanh</span>
            </div>

            <div class="bento-grid-v2">
              <div class="bento-cell">
                <span class="bento-label" id="rev-customer-label">${F.user} Khách hàng <span id="rev-customer-order-count" class="customer-order-count-badge" style="display:none; background:#dbeafe; color:#0284c7; padding:0.5px 6px; border-radius:10px; font-weight:700; font-size:10.5px; margin-left:3px;">(0)</span></span>
                <span id="rev-name" class="bento-val review-editable" contenteditable="true" title="Bấm để sửa">---</span>
              </div>

              <div class="bento-cell">
                <div class="bento-label-row">
                  <span class="bento-label">${F.phone} Điện thoại</span>
                  <button class="copy-btn mini-copy" data-copy="rev-phone" title="Sao chép SĐT">${F.copy}</button>
                </div>
                <span id="rev-phone" class="bento-val review-editable" contenteditable="true" title="Bấm để sửa">---</span>
              </div>

              <div class="bento-cell">
                <span class="bento-label">${F.orderCode} Mã đơn</span>
                <span id="rev-code" class="bento-val review-editable" contenteditable="true" title="Bấm để sửa">---</span>
              </div>

              <div class="bento-cell">
                <span class="bento-label">${F.fee} Thu cước</span>
                <span id="rev-fee" class="bento-val fee-status fee-status--no">KHÔNG</span>
              </div>
            </div>

            <div class="cod-primary-card">
              <div class="cod-card-left">
                <span class="cod-card-label">💰 TIỀN THU HỘ (COD)</span>
                <span id="rev-cod-status" class="cod-status-badge">✓ Hợp lệ</span>
              </div>
              <div class="cod-card-right">
                <span id="rev-cod" class="cod-primary-val review-editable" contenteditable="true" title="Bấm để chỉnh sửa tiền COD">0 đ</span>
              </div>
            </div>

            <div class="address-engine-card">
              <div class="address-engine-header">
                <div class="address-title-group">
                  <span class="address-engine-title">📍 ĐỊA CHỈ GIAO HÀNG</span>
                  <span id="address-status-badge" class="address-verified-badge">✓ Đã tối ưu</span>
                </div>
                <button class="copy-btn" data-copy="rev-address" title="Sao chép địa chỉ">${F.copy}</button>
              </div>

              <div class="address-main-box">
                <span id="rev-address" class="address-text-main review-editable" contenteditable="true" title="Bấm để chỉnh sửa trực tiếp">---</span>
              </div>

              <details id="address-reference-disclosure" class="address-reference-disclosure">
                <summary>
                  <span class="address-reference-title">Gợi ý tham khảo để đối chiếu</span>
                  <span id="address-reference-status" class="address-reference-status">Đã bóc tách</span>
                </summary>
                <div id="address-reference-box" class="address-reference-box" aria-live="polite">
                <button class="address-reference-option" data-address-format="clean" type="button" title="Áp dụng địa chỉ 3 cấp đầy đủ">
                  <span class="address-reference-label">✨ 3 Cấp đầy đủ</span>
                  <span id="rev-suggest-clean" class="address-reference-value">---</span>
                </button>
                <button class="address-reference-option" data-address-format="2level" type="button" title="Áp dụng địa chỉ 2 cấp mới">
                  <span class="address-reference-label">🎯 2 Cấp mới</span>
                  <span id="rev-suggest-2level" class="address-reference-value">---</span>
                </button>
                  <span class="address-reference-help">Bấm vào gợi ý nếu muốn thay địa chỉ giao hàng.</span>
                </div>
              </details>

              <div class="address-format-bar">
                <span class="format-bar-label">Đổi chuẩn:</span>
                <button id="btn-switch-clean" class="format-pill-btn active" title="Dùng địa chỉ đầy đủ 3 cấp">✨ 3 Cấp đầy đủ</button>
                <button id="btn-switch-2level" class="format-pill-btn" title="Dùng địa chỉ quy đổi 2 cấp">🎯 2 Cấp mới</button>
              </div>

              <div class="address-accordion">
                <button id="address-accordion-btn" class="accordion-toggle-btn" type="button">
                  <span>⚙ Chi tiết chuẩn hóa địa giới</span>
                  <span id="accordion-arrow" class="accordion-arrow">▾</span>
                </button>
                <div id="address-accordion-content" class="accordion-content" style="display: none;">
                  <div id="ai-merger-notice" style="display: none;"></div>
                  <div class="accordion-detail-row">
                    <span class="acc-label">Địa chỉ gốc:</span>
                    <span id="rev-raw-address" class="acc-val">---</span>
                  </div>
                  <div class="accordion-detail-grid">
                    <div class="acc-grid-item">
                      <span class="acc-sublabel">Phường/Xã:</span>
                      <span id="rev-addr-ward" class="acc-subval">---</span>
                    </div>
                    <div class="acc-grid-item">
                      <span class="acc-sublabel">Quận/Huyện:</span>
                      <span id="rev-addr-district" class="acc-subval">---</span>
                    </div>
                    <div class="acc-grid-item acc-full">
                      <span class="acc-sublabel">Tỉnh/TP:</span>
                      <span id="rev-addr-province" class="acc-subval">---</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <section id="customer-history-card" class="customer-history-card" hidden>
            <div class="customer-history-heading">
              <div class="customer-history-title-wrap">
                <span class="customer-history-icon">🕒</span>
                <strong>Lịch sử khách hàng</strong>
                <span id="customer-history-count" class="customer-history-count-badge" title="Số đơn đã lên" aria-label="Số đơn đã lên" hidden></span>
              </div>
              <button id="customer-history-search-toggle" type="button" class="customer-history-toggle-btn" title="Tìm kiếm theo SĐT khác">🔍</button>
            </div>
            <div id="customer-history-search-row" class="customer-history-search-row" style="display: none;">
              <input id="customer-history-search" type="search" placeholder="Nhập tên hoặc SĐT khách hàng khác..." autocomplete="off">
              <button id="customer-history-search-btn" type="button">Tìm</button>
            </div>
            <div id="customer-history-result" class="customer-history-result">Đang cập nhật lịch sử khách hàng...</div>
          </section>
        </div>

        <div id="panel-sticky-footer" class="panel-sticky-footer">
          <div id="order-readiness-bar" class="order-readiness-bar readiness-idle">
            <span class="readiness-dot"></span>
            <span id="readiness-text" class="readiness-text">⚪ Chờ bóc tách nội dung đơn</span>
          </div>
          <div class="panel-bottom-actions">
            <button id="btnFillVNPost" class="btn-fill btn-fill-vnpost" style="${M};" disabled>
              ${F.fill} <span>Nhập đơn</span>
            </button>
            <button id="btnFillJT" class="btn-fill btn-fill-jt" style="${Q};" disabled>
              ${F.fill} <span>Nhập đơn</span>
            </button>
            <button id="btnAiVerify" class="btn-fill btn-ai-verify" type="button" title="Chạy AI đối soát & thẩm định nâng cao" style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); flex: 1; display: none;">
              ✨ <span>Thẩm định AI</span>
            </button>
            <button id="btnSaveOrder" class="btn-fill btn-save-order" disabled>
              ${F.save} <span>Lưu đơn</span>
            </button>
          </div>
          <div id="gemini-progress-container" aria-label="Tiến trình bóc tách đơn hàng">
            <span id="ai-status" hidden>Đang xử lý</span><span id="ai-percent" hidden>0%</span>
            <span id="parse-step-customer" hidden></span><span id="parse-step-phone" hidden></span>
            <span id="parse-step-cod" hidden></span><span id="parse-step-address" hidden></span>
            <div class="progress-bar-bg"><div id="gemini-progress-bar"></div></div>
          </div>
        </div>
      `,n.appendChild(c);const qe=n.querySelector("#vnpost-dock-toggle-tab");qe&&qe.remove();const te=document.createElement("div");te.id="vnpost-dock-toggle-tab",te.textContent="AUTO FILL",te.title="Mở bảng Auto Fill",te.style.setProperty("--theme-color",ne),n.appendChild(te);const v=n.getElementById("vnpost-panel-header-text");v&&(v.textContent=_.title||"");let N="",V="";const Z=()=>{try{const e=n.getElementById("panel-shop-name"),t=n.getElementById("panel-user-account"),o=n.getElementById("panel-carrier-account"),s=typeof globalThis.detectCarrierAccount=="function"?globalThis.detectCarrierAccount(_.id):"";if(e&&(V?(e.textContent=V,e.title=`Shop đang làm việc: ${V}`,e.classList.remove("context-missing")):(e.textContent="Chưa chọn Shop",e.title="Chưa xác định Shop đang làm việc",e.classList.add("context-missing"))),t){const D=N&&(N.includes("@")?N.split("@")[0]:N);t.textContent=D||"Chưa xác định tài khoản",t.title=D?`Tài khoản đăng nhập tiện ích: ${N}`:"Chưa xác định tài khoản đăng nhập Extension",t.classList.toggle("context-missing",!D)}o&&(o.textContent=s||"Chưa nhận diện tài khoản",o.title=s?`Tài khoản bưu điện trên ${_.title}: ${s}`:`Chưa nhận diện tài khoản bưu điện trên ${_.title}`,o.classList.toggle("context-missing",!s));const u=N&&(N.includes("@")?N.split("@")[0]:N),m=n.getElementById("panel-menu-user"),O=n.getElementById("panel-menu-carrier"),W=n.getElementById("panel-menu-shop");m&&(m.textContent=u||"Chưa xác định tài khoản"),O&&(O.textContent=s||"Chưa nhận diện tài khoản bưu điện"),W&&(W.textContent=V||"Chưa chọn Shop")}catch{}},G=()=>{try{typeof AuthSession<"u"&&typeof AuthSession.getSession=="function"&&AuthSession.getSession().then(t=>{var o,s,u;t&&(N=((o=t.user)==null?void 0:o.full_name)||((s=t.user)==null?void 0:s.username)||((u=t.user)==null?void 0:u.email)||"",V=t.shop_name||"",Z())}).catch(()=>{});let e=!1;try{e=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}e&&chrome.storage&&chrome.storage.local&&chrome.storage.local.get(["vnpost_session","activeShopName","activeShop","currentUser"],t=>{var o,s,u;if(!(chrome.runtime&&chrome.runtime.lastError)&&t){const m=t.vnpost_session;!N&&m&&(N=((o=m.user)==null?void 0:o.full_name)||((s=m.user)==null?void 0:s.username)||((u=m.user)==null?void 0:u.email)||t.currentUser||""),V||(V=(m==null?void 0:m.shop_name)||t.activeShopName||(t.activeShop?typeof t.activeShop=="object"?t.activeShop.name:"Shop #"+t.activeShop:"")),Z()}})}catch{}};G(),setInterval(Z,2500),setInterval(G,4e3);try{typeof chrome<"u"&&chrome.runtime&&chrome.runtime.id&&chrome.storage&&chrome.storage.onChanged&&chrome.storage.onChanged.addListener((e,t)=>{t==="local"&&(e.vnpost_session||e.activeShopName||e.activeShop||e.currentUser)&&G()})}catch{}At(c,n.getElementById("vnpost-panel-header"));const ee=n.getElementById("vnpost-btn-dock-toggle");te.addEventListener("click",e=>{e.stopPropagation(),yt(c,te,ee,"docked",{collapsed:!1}),Ue.set({panel_display_mode:"docked",panel_dock_collapsed:!1,panelMinimized:!1})}),Ue.get(["panel_display_mode","panel_dock_collapsed","panel_float_position","panelMinimized","antigravity_ui_theme"],(e={})=>{const t=e.panel_display_mode==="floating"?"floating":"docked",o=!!(e.panel_dock_collapsed||e.panel_display_mode===void 0&&e.panelMinimized);if(t==="floating"&&e.panelMinimized&&c.classList.add("minimized"),yt(c,te,ee,t,{collapsed:o,position:e.panel_float_position}),e.antigravity_ui_theme!==void 0)if(e.antigravity_ui_theme==="dark"){c.classList.remove("light-mode");try{localStorage.setItem("antigravity_ui_theme","dark")}catch{}}else{c.classList.add("light-mode");try{localStorage.setItem("antigravity_ui_theme","light")}catch{}}}),n.getElementById("btnParseOrder").addEventListener("click",a);const ie=n.getElementById("btnAiVerify");ie&&ie.addEventListener("click",()=>{typeof globalThis.handleAiVerifyManual=="function"&&globalThis.handleAiVerifyManual()}),n.getElementById("btnClearOrder").addEventListener("click",p),n.getElementById("btnFillVNPost").addEventListener("click",function(){r("vnpost")}),n.getElementById("btnFillJT").addEventListener("click",function(){r("jt")});const R=n.getElementById("panel-account-trigger"),J=n.getElementById("panel-account-menu"),w=()=>{!J||!R||(J.hidden=!0,R.setAttribute("aria-expanded","false"))};R==null||R.addEventListener("click",e=>{e.stopPropagation(),J.hidden=!J.hidden,R.setAttribute("aria-expanded",String(!J.hidden))}),($=n.getElementById("panel-menu-settings"))==null||$.addEventListener("click",()=>{w(),typeof h=="function"&&h()}),(q=n.getElementById("panel-menu-logout"))==null||q.addEventListener("click",async()=>{w(),typeof AuthService<"u"&&typeof AuthService.logout=="function"&&(await AuthService.logout(),typeof globalThis.checkUrlAndInject=="function"&&globalThis.checkUrlAndInject())}),document.addEventListener("pointerdown",w),(l=n.getElementById("panel-fix-information"))==null||l.addEventListener("click",()=>{var e;(e=n.querySelector(".review-editable.is-invalid"))==null||e.focus()});const x=e=>String(e||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim(),I=async e=>{if(typeof AuthSession>"u"||typeof AuthSession.getSession!="function"||typeof SupabaseCloud>"u")return null;const t=await AuthSession.getSession().catch(()=>null),o=await SupabaseCloud.loadConfig().catch(()=>null);if(!(t!=null&&t.active_shop_id)||!(t!=null&&t.access_token)||!(o!=null&&o.url)||!(o!=null&&o.anonKey))return null;const s=String(e||"").replace(/\D/g,"").replace(/^84(?=\d{9}$)/,"0");if(s.length<9)return null;const u={apikey:o.anonKey,Authorization:`Bearer ${t.access_token}`},m=`${String(o.url).replace(/\/$/,"")}/rest/v1`,O=new AbortController,W=setTimeout(()=>O.abort(),1200);try{const D=await fetch(`${m}/rpc/customer_hub_lookup`,{method:"POST",headers:{...u,"Content-Type":"application/json"},body:JSON.stringify({p_shop_id:t.active_shop_id,p_phone:s}),signal:O.signal});if(!D.ok)return null;const U=await D.json();if(!U)return{customer:null,orders:[],addresses:[]};const[ce,ve]=await Promise.all([fetch(`${m}/customer_order_links?shop_id=eq.${encodeURIComponent(t.active_shop_id)}&customer_id=eq.${U.id}&order=ordered_at.desc&limit=5&select=*`,{headers:u,signal:O.signal}),fetch(`${m}/customer_addresses?shop_id=eq.${encodeURIComponent(t.active_shop_id)}&customer_id=eq.${U.id}&order=successful_delivery_count.desc,last_used_at.desc&limit=3&select=*`,{headers:u,signal:O.signal})]);return{customer:U,orders:ce.ok?await ce.json():[],addresses:ve.ok?await ve.json():[]}}catch{return null}finally{clearTimeout(W)}},K=e=>{const t=n.getElementById("rev-customer-order-count");if(!t)return;const o=parseInt(e,10)||0;o>0?(t.textContent=`(${o})`,t.style.display="inline-flex",t.title=`Khách hàng này đã từng lên ${o} đơn hàng thành công`):(t.style.display="none",t.textContent="")};globalThis.setPanelCustomerOrderCountBadge=K;const ke=e=>{if(!e)return"---";try{const t=new Date(e);if(isNaN(t.getTime()))return String(e);const o=new Date,s=t.toDateString()===o.toDateString(),u=String(t.getHours()).padStart(2,"0"),m=String(t.getMinutes()).padStart(2,"0"),O=`${u}:${m}`,W=String(t.getDate()).padStart(2,"0"),D=String(t.getMonth()+1).padStart(2,"0"),U=t.getFullYear();return s?`Hôm nay ${O}`:`${O} · ${W}/${D}/${U}`}catch{return String(e)}},Be=e=>{if(!e)return"Chưa rõ thời gian";try{const t=new Date(e);if(isNaN(t.getTime()))return String(e);const o=String(t.getHours()).padStart(2,"0"),s=String(t.getMinutes()).padStart(2,"0"),u=String(t.getSeconds()).padStart(2,"0"),m=String(t.getDate()).padStart(2,"0"),O=String(t.getMonth()+1).padStart(2,"0"),W=t.getFullYear();return`${o}:${s}:${u} ngày ${m}/${O}/${W}`}catch{return String(e)}},Se=async e=>{var sn;const t=n.getElementById("customer-history-card"),o=n.getElementById("customer-history-result"),s=n.getElementById("customer-history-count");if(!t||!o)return;const u=String(e||"").trim();if(!u){t.hidden=!0,o.textContent="Chưa có thông tin khách hàng để xem lịch sử.",s&&(s.textContent="",s.hidden=!0),K(0);return}t.hidden=!1,o.replaceChildren();const m=document.createElement("div");m.className="customer-history-loading",m.textContent="⏳ Đang tải lịch sử đơn hàng...",o.appendChild(m);const O=u.replace(/\D/g,""),W=x(u),[D,U]=await Promise.all([I(u).catch(()=>null),(async()=>{try{if(typeof OrderStorage<"u"){if(typeof OrderStorage._getSubmittedOrdersFromLocal=="function"){const C=await OrderStorage._getSubmittedOrdersFromLocal().catch(()=>[]);if(Array.isArray(C)&&C.length>0)return C}if(typeof OrderStorage.getSubmittedOrders=="function")return await OrderStorage.getSubmittedOrders().catch(()=>[])}}catch{}return[]})()]),ce=(U||[]).filter(C=>{if(!C)return!1;const re=String(C.phone||"").replace(/\D/g,""),j=x(C.name||C.customer_name||"");return O.length>=7?re===O||re.endsWith(O)||O.endsWith(re):W.length>=2&&(j.includes(W)||W.includes(j))}),ve=[],ot=new Set,Ie=C=>{var be,Ke,ht;if(!C)return;const re=String(C.orderCode||C.order_code||C.source_order_id||"").trim(),j=String(C.trackingCode||C.tracking_code||"").trim(),Ae=String(C.id||"").trim(),le=j||re||Ae;if(le&&ot.has(le))return;le&&ot.add(le);const Ce=C.submittedAt||C.submitted_at||C.ordered_at||C.createdAt||C.created_at||null,at=Number(C.codAmount??C.cod_amount??C.cod??0),rt=String(C.name||C.customer_name||((be=D==null?void 0:D.customer)==null?void 0:be.name)||"").trim(),Ge=String(C.phone||((Ke=D==null?void 0:D.customer)==null?void 0:Ke.normalized_phone)||((ht=D==null?void 0:D.customer)==null?void 0:ht.phone)||"").trim(),ut=String(C.address||C.raw_address||"").trim(),Ve=String(C.carrier||C.platform||"").trim(),Re=String(C.status||"success").trim(),Nt=String(C.goods||C.productItem||C.product||C.items||"").trim(),He=String(C.note||C.extraNote||C.notes||"").trim();ve.push({id:Ae,orderCode:re,trackingCode:j,name:rt,phone:Ge,address:ut,codAmount:at,carrier:Ve,status:Re,submittedAt:Ce,goods:Nt,note:He})};ce.forEach(Ie),((D==null?void 0:D.orders)||[]).forEach(Ie),ve.sort((C,re)=>{const j=C.submittedAt?new Date(C.submittedAt).getTime():0;return(re.submittedAt?new Date(re.submittedAt).getTime():0)-j});const X=(D==null?void 0:D.customer)||null,Oe=Math.max(Number((X==null?void 0:X.total_orders)||0),ve.length);s&&(s.textContent=`${Oe} đơn`,s.hidden=Oe===0,s.setAttribute("aria-label",`${Oe} đơn đã lên`)),K(Oe),o.replaceChildren();const Je=document.createElement("div");Je.className="customer-history-profile";const me=document.createElement("div");me.className="customer-history-name-row";const st=(X==null?void 0:X.name)||ce[0]&&(ce[0].name||ce[0].customer_name)||u,Tt=(X==null?void 0:X.normalized_phone)||(X==null?void 0:X.phone)||O||"";me.innerHTML=`<strong>${de(st)}</strong>${Tt?`<span class="customer-history-phone"> · ${de(Tt)}</span>`:""}`,Je.appendChild(me);const Ht=document.createElement("div");Ht.className=`customer-history-summary risk-${(X==null?void 0:X.risk_level)||"safe"}`;const hn={vip:"VIP",repeat:"Khách quen",churn_risk:"Ngủ đông",risk:"Cần kiểm tra",new:"Khách mới"},gn=(X==null?void 0:X.segment)||(Oe>=5?"vip":Oe>=2?"repeat":"new"),fn=Number((X==null?void 0:X.total_spent)||(X==null?void 0:X.total_cod)||ve.reduce((C,re)=>C+(re.codAmount||0),0));if(Ht.textContent=`${hn[gn]||"Khách hàng"} · LTV ${fn.toLocaleString("vi-VN")} đ${X!=null&&X.is_blacklisted?` · ⚠️ CẢNH BÁO: ${X.blacklist_reason||"Danh sách đen"}`:""}`,Je.appendChild(Ht),o.appendChild(Je),ve.length>0){const C=document.createElement("div");C.className="customer-history-subheading",C.innerHTML=`<span>Đơn đã lên (${ve.length}) — Bấm vào để xem chi tiết:</span>`,o.appendChild(C);const re=document.createElement("div");re.className="customer-history-orders",ve.slice(0,10).forEach((j,Ae)=>{const le=document.createElement("div");le.className="customer-history-order is-clickable",le.setAttribute("tabindex","0"),le.setAttribute("role","button"),le.setAttribute("aria-expanded","false");const Ce=j.orderCode||j.trackingCode||`Đơn #${Ae+1}`,at=ke(j.submittedAt),rt=Number(j.codAmount||0).toLocaleString("vi-VN")+" đ",Ge=(j.carrier||"").toUpperCase(),ut=document.createElement("div");ut.className="customer-history-order-summary",ut.innerHTML=`
              <div class="customer-history-order-left">
                <div class="customer-history-order-code">
                  <span class="order-code-title">Mã: ${de(Ce)}</span>
                  ${j.trackingCode&&j.trackingCode!==j.orderCode?`<span class="order-tracking-pill" title="Mã vận đơn">${de(j.trackingCode)}</span>`:""}
                </div>
                <div class="customer-history-order-meta">
                  ${Ge?`<span class="order-carrier-badge carrier-${Ge.toLowerCase()}">${de(Ge)}</span>`:""}
                  <span class="order-time-badge" title="Thời gian lên đơn">🕒 ${de(at)}</span>
                </div>
              </div>
              <div class="customer-history-order-right">
                <span class="customer-history-order-cod" title="Tiền COD">${de(rt)}</span>
                <span class="customer-history-chevron">▾</span>
              </div>
            `;const Ve=document.createElement("div");Ve.className="customer-history-order-details",Ve.style.display="none";let Re="";(j.name||j.phone)&&(Re+=`
                <div class="history-detail-row">
                  <span class="history-detail-label">👤 Khách:</span>
                  <span class="history-detail-val"><strong>${de(j.name||"Người nhận")}</strong> ${j.phone?`(${de(j.phone)})`:""}</span>
                </div>`),j.address&&(Re+=`
                <div class="history-detail-row history-detail-addr-row">
                  <span class="history-detail-label">📍 Địa chỉ:</span>
                  <div class="history-detail-addr-wrap">
                    <span class="history-detail-val">${de(j.address)}</span>
                    <button type="button" class="btn-history-apply-addr" title="Điền địa chỉ này vào đơn hiện tại">
                      ✨ Áp dụng địa chỉ này
                    </button>
                  </div>
                </div>`),j.goods&&(Re+=`
                <div class="history-detail-row">
                  <span class="history-detail-label">📦 Hàng:</span>
                  <span class="history-detail-val">${de(j.goods)}</span>
                </div>`),j.note&&(Re+=`
                <div class="history-detail-row">
                  <span class="history-detail-label">📝 Ghi chú:</span>
                  <span class="history-detail-val">${de(j.note)}</span>
                </div>`),Re+=`
              <div class="history-detail-row history-detail-timing">
                <span class="history-detail-label">⏰ Ngày giờ:</span>
                <span class="history-detail-val">${de(Be(j.submittedAt))}</span>
              </div>`,Ve.innerHTML=Re;const Nt=Ve.querySelector(".btn-history-apply-addr");Nt&&j.address&&Nt.addEventListener("click",He=>{var an;He.stopPropagation();let be=j.address;typeof AddressSanitizer<"u"&&typeof AddressSanitizer.deduplicate=="function"&&(be=AddressSanitizer.deduplicate(be));const Ke=n.getElementById("rev-address"),ht=n.getElementById("rev-raw-address");Ke&&(Ke.textContent=be),ht&&(ht.textContent=be),globalThis.parsedDataStore&&(globalThis.parsedDataStore.address=be),typeof refreshAddressSuggestion=="function"&&refreshAddressSuggestion(be,((an=globalThis.parsedDataStore)==null?void 0:an.phone)||""),typeof showVnpostToast=="function"&&showVnpostToast(`✨ Đã áp dụng địa chỉ từ đơn trước (${Ce})!`,"success")}),le.addEventListener("click",He=>{if(He.target.closest(".btn-history-apply-addr"))return;const be=Ve.style.display!=="none";Ve.style.display=be?"none":"grid",le.classList.toggle("is-expanded",!be),le.setAttribute("aria-expanded",String(!be));const Ke=le.querySelector(".customer-history-chevron");Ke&&(Ke.textContent=be?"▾":"▴")}),le.addEventListener("keydown",He=>{(He.key==="Enter"||He.key===" ")&&(He.preventDefault(),le.click())}),le.append(ut,Ve),re.appendChild(le)}),o.appendChild(re)}else{const C=document.createElement("div");C.className="customer-history-no-orders",C.textContent="Chưa tìm thấy đơn hàng nào đã từng lên của khách hàng này.",o.appendChild(C)}if((sn=D==null?void 0:D.addresses)!=null&&sn.length){const C=document.createElement("div");C.className="customer-history-addresses";const re=document.createElement("span");re.className="customer-history-address-title",re.textContent="Địa chỉ từng giao — bấm để áp dụng",C.appendChild(re),D.addresses.forEach(j=>{const Ae=document.createElement("button");Ae.type="button",Ae.className="customer-history-address-option",Ae.textContent=`${j.raw_address} · ${j.use_count||1} lần`,Ae.addEventListener("click",le=>{var Ge;le.stopPropagation();let Ce=j.raw_address||j.normalized_address;if(!Ce)return;typeof AddressSanitizer<"u"&&typeof AddressSanitizer.deduplicate=="function"&&(Ce=AddressSanitizer.deduplicate(Ce));const at=n.getElementById("rev-address"),rt=n.getElementById("rev-raw-address");at&&(at.textContent=Ce),rt&&(rt.textContent=Ce),globalThis.parsedDataStore&&(globalThis.parsedDataStore.address=Ce),typeof refreshAddressSuggestion=="function"&&refreshAddressSuggestion(Ce,((Ge=globalThis.parsedDataStore)==null?void 0:Ge.phone)||""),typeof showVnpostToast=="function"&&showVnpostToast("Đã áp dụng địa chỉ lịch sử theo lựa chọn của bạn.","success")}),C.appendChild(Ae)}),o.appendChild(C)}};globalThis.lookupPanelCustomerHistory=Se;const _e=n.getElementById("customer-history-search"),ye=n.getElementById("customer-history-search-row"),ue=n.getElementById("customer-history-search-toggle");ue==null||ue.addEventListener("click",e=>{if(e.stopPropagation(),!ye)return;const t=ye.style.display==="none";ye.style.display=t?"grid":"none",t&&_e&&_e.focus()}),(d=n.getElementById("customer-history-search-btn"))==null||d.addEventListener("click",()=>Se(_e==null?void 0:_e.value)),_e==null||_e.addEventListener("keydown",e=>{e.key==="Enter"&&(e.preventDefault(),Se(_e.value))});const Ee=n.getElementById("address-accordion-btn"),dt=n.getElementById("address-accordion-content");Ee&&dt&&Ee.addEventListener("click",e=>{e.stopPropagation();const t=dt.style.display!=="none";dt.style.display=t?"none":"flex",Ee.classList.toggle("open",!t)});const Pe=n.getElementById("btn-switch-clean"),We=n.getElementById("btn-switch-2level"),et=e=>{const t=e?"rev-suggest-2level":"rev-suggest-clean",o=n.getElementById(t),s=o?o.textContent.trim():"";if(s&&typeof E=="function"){E(s),Pe&&We&&(Pe.classList.toggle("active",!e),We.classList.toggle("active",e));const u=n.getElementById("address-reference-disclosure")||n.querySelector(".address-reference-disclosure");u&&(u.style.display=e?"none":"");const m=n.getElementById("address-status-badge");m&&(m.textContent=e?"🎯 Địa chỉ 2 Cấp":"✓ Đã tối ưu",m.title=e?"Địa chỉ được nhận diện theo chuẩn 2 cấp (không chèn quận).":"Địa chỉ chuẩn hóa 3 cấp đầy đủ."),showVnpostToast(e?"🎯 Đã áp dụng địa chỉ 2 cấp mới":"✨ Đã chọn địa chỉ 3 cấp đầy đủ","success")}};Pe&&Pe.addEventListener("click",e=>{e.stopPropagation(),et(!1)}),We&&We.addEventListener("click",e=>{e.stopPropagation(),et(!0)}),n.querySelectorAll(".address-reference-option").forEach(e=>{e.addEventListener("click",t=>{t.stopPropagation(),et(e.dataset.addressFormat==="2level")})}),n.querySelectorAll(".copy-btn").forEach(e=>{e.addEventListener("click",t=>{t.stopPropagation();const o=e.getAttribute("data-copy"),s=o?n.getElementById(o):null;if(s){const u=s.textContent.trim();u&&navigator.clipboard.writeText(u).then(()=>{const m=e.innerHTML;e.innerHTML=F.check,setTimeout(()=>{e.innerHTML=m},1500),showVnpostToast("📋 Đã sao chép: "+u.substring(0,40)+(u.length>40?"...":""),"success")}).catch(()=>{showVnpostToast("❌ Không thể sao chép","error")})}})}),typeof L=="function"&&n.getElementById("btnSaveOrder").addEventListener("click",L),typeof h=="function"&&n.getElementById("vnpost-btn-settings").addEventListener("click",h),ee&&ee.addEventListener("click",e=>{e.stopPropagation();const t=c.classList.contains("panel-docked")?"floating":"docked",o=t==="floating"?{top:Math.max(20,c.offsetTop||20),left:Math.max(20,window.innerWidth-400)}:null;yt(c,te,ee,t,{collapsed:!1,position:o}),Ue.set({panel_display_mode:t,panel_dock_collapsed:!1,panelMinimized:!1,...o?{panel_float_position:o}:{}})});const tt=n.getElementById("vnpost-btn-theme");tt&&tt.addEventListener("click",e=>{e.stopPropagation();const t=c.classList.toggle("light-mode");It(t),showVnpostToast(t?"☀️ Đã chuyển sang giao diện Sáng":"🌙 Đã chuyển sang giao diện Tối","success")});const z=n.getElementById("rawOrderText"),we=n.getElementById("vnpost-draft-queue"),Te=n.getElementById("draft-queue-badge"),Ne=n.getElementById("draft-queue-mini-summary"),xe=n.getElementById("btn-draft-queue-toggle-collapse"),se=n.getElementById("draft-current-index"),vt=n.getElementById("draft-current-summary"),Le=n.getElementById("btn-draft-prev"),nt=n.getElementById("btn-draft-next"),$e=n.getElementById("btn-draft-load"),ze=n.getElementById("btn-draft-fill-next"),Kt=n.getElementById("btn-draft-delete"),Ut=n.getElementById("btn-draft-clear-all"),Wt=n.getElementById("btn-draft-queue-clear");let Y=[],ae=0,ge=!1,Bt=-1;async function Fe(){var e,t,o,s;if(we)try{let u=!0;try{if(typeof chrome<"u"&&((e=chrome.storage)!=null&&e.local)){const U=await new Promise(ce=>chrome.storage.local.get(["draft_queue_enabled","draft_queue_collapsed"],ce));U&&U.draft_queue_enabled!==void 0&&(u=!!U.draft_queue_enabled),U&&U.draft_queue_collapsed!==void 0&&(ge=!!U.draft_queue_collapsed)}else{const U=localStorage.getItem("draft_queue_enabled");U!==null&&(u=U==="true");const ce=localStorage.getItem("draft_queue_collapsed");ce!==null&&(ge=ce==="true")}}catch{}if(typeof OrderStorage>"u"||typeof OrderStorage.getOrders!="function")return;typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),Y=(await OrderStorage.getOrders()||[]).filter(U=>U&&!U.submittedAt&&!U.trackingCode&&!U.tracking_code);const O=n.getElementById("header-draft-count-badge"),W=n.getElementById("vnpost-btn-toggle-draft-queue");if(O&&(Y.length>0?(O.textContent=String(Y.length),O.style.display="inline-flex",O.classList.add("has-drafts-pulse"),W&&(W.classList.add("has-drafts-active"),W.title=`Hàng đợi có ${Y.length} đơn nháp sẵn sàng lên đơn`)):(O.style.display="none",O.classList.remove("has-drafts-pulse"),W&&(W.classList.remove("has-drafts-active"),W.title="Bật / Tắt Hàng đợi đơn nháp"))),Y.length===0){we.style.display="none",Te&&(Te.textContent="0 đơn"),ae=0,Bt=0,(t=globalThis.parsedDataStore)!=null&&t.savedOrderId&&(globalThis.parsedDataStore=null,z&&(z.value=""),typeof globalThis.resetSourceOrderCard=="function"&&globalThis.resetSourceOrderCard());return}if(Bt!==Y.length&&(Bt=Y.length,typeof showVnpostToast=="function"&&showVnpostToast(`📥 Hàng đợi: Có ${Y.length} đơn nháp sẵn sàng lên đơn!`,"info")),!u){u=!0;try{typeof chrome<"u"&&((o=chrome.storage)!=null&&o.local)&&chrome.storage.local.set({draft_queue_enabled:!0}),localStorage.setItem("draft_queue_enabled","true")}catch{}}ae>=Y.length&&(ae=Math.max(0,Y.length-1)),we.style.display="flex",Te&&(Te.textContent=`${Y.length} đơn`);const D=(s=globalThis.parsedDataStore)==null?void 0:s.savedOrderId;D&&!Y.some(U=>U.id===D)&&Xe(),pt(),ct()}catch(u){console.warn("refreshDraftQueue error",u)}}Le&&Le.addEventListener("click",e=>{e.stopPropagation(),ae>0&&(ae--,pt(),Xe())}),nt&&nt.addEventListener("click",e=>{e.stopPropagation(),ae<Y.length-1&&(ae++,pt(),Xe())}),$e&&$e.addEventListener("click",e=>{e.stopPropagation(),Xe()}),ze&&ze.addEventListener("click",e=>{e.stopPropagation(),Xe();const o=(_.id||"vnpost")==="vnpost"?n.getElementById("btnFillVNPost"):n.getElementById("btnFillJT");o&&!o.disabled&&(o.click(),showVnpostToast(`⚡ Đang điền đơn ${ae+1}...`,"info"),ae<Y.length-1&&setTimeout(()=>{ae++,pt(),Xe()},1200))}),Kt&&Kt.addEventListener("click",async e=>{var o;if(e.stopPropagation(),!Y.length)return;const t=Y[ae];if(t&&confirm(`Xóa đơn nháp của "${t.name||t.phone||"khách này"}" khỏi hàng đợi?`))try{if(typeof OrderStorage<"u"&&typeof OrderStorage.deleteOrder=="function"){await OrderStorage.deleteOrder(t.id),typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),showVnpostToast("🗑️ Đã xóa 1 đơn khỏi hàng đợi.","success");try{typeof chrome<"u"&&((o=chrome.runtime)!=null&&o.sendMessage)&&chrome.runtime.sendMessage({action:"draftOrdersUpdated",source:"panel"},()=>{chrome.runtime.lastError}),window.dispatchEvent(new CustomEvent("draft-queue-updated"))}catch{}await Fe()}}catch(s){showVnpostToast("Lỗi khi xóa đơn: "+s.message,"error")}}),Ut&&Ut.addEventListener("click",async e=>{var o;if(e.stopPropagation(),!Y.length)return;const t=Y.length;if(confirm(`Bạn có chắc muốn xóa sạch toàn bộ ${t} đơn nháp khỏi hàng đợi?`))try{if(typeof OrderStorage<"u"){const s=Y.map(u=>u.id).filter(Boolean);if(typeof OrderStorage.deleteBulkOrders=="function")await OrderStorage.deleteBulkOrders(s);else if(typeof OrderStorage.deleteOrder=="function")for(const u of s)await OrderStorage.deleteOrder(u);typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),showVnpostToast(`🧹 Đã dọn sạch ${t} đơn nháp khỏi hàng đợi!`,"success");try{typeof chrome<"u"&&((o=chrome.runtime)!=null&&o.sendMessage)&&chrome.runtime.sendMessage({action:"draftOrdersUpdated",source:"panel"},()=>{chrome.runtime.lastError}),window.dispatchEvent(new CustomEvent("draft-queue-updated"))}catch{}await Fe()}}catch(s){showVnpostToast("Lỗi khi dọn hàng đợi: "+s.message,"error")}}),xe&&xe.addEventListener("click",async e=>{var t;e.stopPropagation(),ge=!ge,ct();try{typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)&&await chrome.storage.local.set({draft_queue_collapsed:ge});try{localStorage.setItem("draft_queue_collapsed",String(ge))}catch{}}catch{}}),Wt&&Wt.addEventListener("click",async e=>{var t;e.stopPropagation();try{typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)&&await chrome.storage.local.set({draft_queue_enabled:!1});try{localStorage.setItem("draft_queue_enabled","false")}catch{}}catch{}we.style.display="none",showVnpostToast("Đã ẩn Hàng đợi đơn nháp. Bấm biểu tượng 📥 trên thanh tiêu đề để bật lại.","info")});const Xt=n.getElementById("vnpost-btn-toggle-draft-queue");Xt&&Xt.addEventListener("click",async e=>{var t,o;e.stopPropagation();try{if(we.style.display==="none"){typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)&&await chrome.storage.local.set({draft_queue_enabled:!0,draft_queue_collapsed:!1});try{localStorage.setItem("draft_queue_enabled","true"),localStorage.setItem("draft_queue_collapsed","false")}catch{}ge=!1,showVnpostToast("✅ Đã BẬT Hàng đợi đơn nháp","info"),await Fe()}else{ge=!ge,ct(),typeof chrome<"u"&&((o=chrome.storage)!=null&&o.local)&&await chrome.storage.local.set({draft_queue_collapsed:ge});try{localStorage.setItem("draft_queue_collapsed",String(ge))}catch{}showVnpostToast(ge?"▾ Đã thu gọn hàng đợi":"▴ Đã mở rộng hàng đợi","info")}}catch(s){console.warn("Lỗi toggle draft queue",s)}}),typeof chrome<"u"&&chrome.storage&&chrome.storage.onChanged&&chrome.storage.onChanged.addListener((e,t)=>{t==="local"&&Object.keys(e).some(s=>s.includes("savedOrders")||s.includes("orders")||s.includes("draft")||s==="vnpost_orders"||s==="draft_queue_updated_at"||s==="draft_queue_enabled"||s==="draft_queue_collapsed")&&(typeof OrderStorage<"u"&&typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),Fe())}),window.addEventListener("storage",e=>{e.key&&(e.key.includes("savedOrders")||e.key.includes("orders")||e.key.includes("draft")||e.key==="draft_queue_enabled"||e.key==="draft_queue_collapsed")&&(typeof OrderStorage<"u"&&typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),Fe())}),window.addEventListener("draft-queue-updated",()=>{typeof OrderStorage<"u"&&typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),Fe()}),typeof chrome<"u"&&chrome.runtime&&chrome.runtime.onMessage&&chrome.runtime.onMessage.addListener(e=>{e&&(e.action==="draftOrdersUpdated"||e.action==="ordersUpdated"||e.action==="refreshDraftQueue")&&(typeof OrderStorage<"u"&&typeof OrderStorage._invalidateOrdersCache=="function"&&OrderStorage._invalidateOrdersCache(),Fe())}),setTimeout(Fe,500);const fe=n.getElementById("source-order-card"),bt=n.getElementById("source-expanded-content"),Qe=n.getElementById("source-collapsed-preview"),Qt=n.getElementById("source-preview-primary"),wt=n.getElementById("source-preview-address"),Zt=n.getElementById("source-dirty-badge"),Jt=n.getElementById("source-dirty-message"),Ze=n.getElementById("btn-edit-source");let xt=!1,Yt=!1,$t=!1,Ot={};const Pt=e=>{Yt=e,fe==null||fe.classList.toggle("source-dirty",e),Zt&&(Zt.style.display=e?"inline-flex":"none"),Jt&&(Jt.style.display=e?"block":"none");const t=n.querySelector("#btnParseOrder span");t&&(t.textContent=e?"Bóc tách lại":"Tách Đơn Tự Động")},Ct=()=>{bt&&(bt.style.display="block"),Qe&&(Qe.style.display="none"),Ze&&(Ze.style.display="none"),fe&&(fe.classList.remove("is-collapsed"),fe.setAttribute("aria-expanded","true"));const e=n.getElementById("panel-duplicate-alert");e&&(e.style.display="none"),window.setTimeout(()=>z==null?void 0:z.focus(),0)},en=(e={})=>{Ot=e;const t=(z==null?void 0:z.value.trim())||"";Qt&&(Qt.textContent="Nội dung đơn hàng gốc"),wt&&(wt.textContent=t||"Chưa có nội dung"),bt&&(bt.style.display="none"),Qe&&(Qe.style.display="flex"),Ze&&(Ze.style.display="inline-flex"),fe&&(fe.classList.add("is-collapsed"),fe.setAttribute("aria-expanded","false")),xt=!0,Pt(!1)};globalThis.collapseSourceOrderCard=en,globalThis.expandSourceOrderCard=Ct;const kt=n.getElementById("panel-image-paste-preview"),St=n.getElementById("panel-pasted-img"),_t=n.getElementById("panel-pasted-img-info"),tn=n.getElementById("btn-remove-pasted-img"),je=n.getElementById("panel-image-ocr-status"),it=n.getElementById("panel-image-ocr-status-text");let nn=null;tn&&tn.addEventListener("click",e=>{e.stopPropagation(),Dt(),showVnpostToast("🗑️ Đã gỡ bỏ ảnh đơn hàng.","info")});async function un(e){var Je;let t=null;try{typeof AuthSession<"u"&&typeof AuthSession.getSession=="function"&&(t=await AuthSession.getSession())}catch{}let o="",s="";try{if(typeof chrome<"u"&&((Je=chrome.storage)!=null&&Je.local)){const me=await new Promise(st=>chrome.storage.local.get(["custom_gemini_api_key","custom_vision_api_key"],st));s=(me==null?void 0:me.custom_gemini_api_key)||"",o=(me==null?void 0:me.custom_vision_api_key)||""}}catch{}const u=await new Promise(me=>{var st;typeof chrome<"u"&&((st=chrome.runtime)!=null&&st.sendMessage)?chrome.runtime.sendMessage({action:"runGeminiVision",imageBase64:e,token:(t==null?void 0:t.access_token)||(t==null?void 0:t.shop_access_key),shopKey:t==null?void 0:t.shop_access_key,shopId:t==null?void 0:t.active_shop_id,deviceId:t==null?void 0:t.device_id,customApiKey:s},Tt=>{chrome.runtime.lastError?me({ok:!1,error:chrome.runtime.lastError.message}):me(Tt||{ok:!1,error:"Không nhận được phản hồi từ Gemini Vision"})}):me({ok:!1,error:"Extension runtime không khả dụng."})});if(!u||!u.ok)throw new Error((u==null?void 0:u.error)||"Gemini Vision không bóc tách được đơn hàng từ ảnh.");const m=u.result||{},O=String(m.name||"").trim(),W=String(m.phone||"").trim(),D=String(m.orderCode||"").trim(),U=parseInt(String(m.codAmount||0).replace(/\D/g,""),10)||0,ce=String(m.correctAddress||m.address||"").trim(),ve=String(m.productItem||"").trim(),ot=String(m.extraNote||"").trim(),Ie=[];O&&Ie.push(`Khách hàng: ${O}`),W&&Ie.push(`SĐT: ${W}`),ce&&Ie.push(`Địa chỉ: ${ce}`),U>0&&Ie.push(`Thu hộ COD: ${U.toLocaleString("vi-VN")} đ`),D&&Ie.push(`Mã đơn: ${D}`),ve&&Ie.push(`Hàng hóa: ${ve}`),ot&&Ie.push(`Ghi chú: ${ot}`);const X=Ie.join(`
`);z&&(z.value=X,z.dispatchEvent(new Event("input",{bubbles:!0})),z.dispatchEvent(new Event("change",{bubbles:!0})));const Oe={name:O,phone:W,orderCode:D,codAmount:U,address:ce,productItem:ve,extraNote:ot,imageThumbnail:e,rawText:X,addressParts:{ward:"",district:"",province:""}};globalThis.parsedDataStore=Oe,globalThis.__AF_INITIAL_PARSED_DATA__=JSON.parse(JSON.stringify(Oe)),globalThis.__AF_RAW_ORDER_INPUT__=X,typeof Ye=="function"&&Ye(Oe),ce&&typeof globalThis.refreshAddressSuggestion=="function"&&globalThis.refreshAddressSuggestion(ce,W).catch(()=>{}),je&&it&&(it.textContent=`✅ Bóc tách ảnh thành công (${u.model||"Gemini Flash"})!`,setTimeout(()=>{je&&(je.style.display="none")},3500)),showVnpostToast(`✨ Đã nhận diện đơn từ ảnh bằng ${u.model||"Gemini Vision"}!`,"success",4e3)}async function Et(e){if(!e||!e.type.startsWith("image/"))return;const t=new FileReader;t.onload=async o=>{const s=o.target.result;if(nn=s,St&&(St.src=s),_t){const u=Math.round(e.size/1024);_t.textContent=`${e.name||"Ảnh dán"} · ${u} KB`}kt&&(kt.style.display="block"),je&&it&&(je.style.display="flex",it.textContent="🚀 Đang nhận diện chữ & bóc tách qua Gemini Vision..."),showVnpostToast("🖼️ Đã nhận ảnh! Đang kích hoạt Gemini Vision bóc tách...","info",3e3);try{await un(s)}catch(u){console.error("[Panel Image Parse] Error:",u),je&&it&&(it.textContent="⚠️ "+(u.message||"Lỗi bóc tách ảnh")),showVnpostToast("❌ "+(u.message||"Lỗi bóc tách ảnh"),"error",5e3)}},t.readAsDataURL(e)}globalThis.resetSourceOrderCard=()=>{xt=!1,Pt(!1),Dt(),z&&(z.value=""),Ot={},wt&&(wt.textContent="---"),Ct();const e=n.getElementById("review-panel"),t=n.getElementById("panel-empty-state"),o=n.getElementById("panel-validation-error"),s=n.getElementById("panel-duplicate-alert");e&&(e.style.display="none"),t&&(t.hidden=!1),o&&(o.hidden=!0),s&&(s.style.display="none");const u=n.getElementById("customer-history-card");u&&(u.hidden=!0),typeof K=="function"&&K(0),lt(null)},window.addEventListener("autofill:clear-order",()=>{globalThis.parsedDataStore=null,typeof globalThis.resetSourceOrderCard=="function"&&globalThis.resetSourceOrderCard()}),Qe==null||Qe.addEventListener("click",Ct),Ze==null||Ze.addEventListener("click",e=>{e.stopPropagation(),Ct()});const on=n.getElementById("btn-close-duplicate-alert");on&&on.addEventListener("click",e=>{e.stopPropagation();const t=n.getElementById("panel-duplicate-alert");t&&(t.style.display="none")}),document.addEventListener("pointerdown",e=>{if(!(!xt||$t||(fe==null?void 0:fe.getAttribute("aria-expanded"))!=="true"||(typeof e.composedPath=="function"?e.composedPath():[]).includes(fe))){if(!Yt){en(Ot);return}$t=!0,window.setTimeout(async()=>{try{await a()}finally{$t=!1}},0)}},!0),z&&(z.addEventListener("focus",()=>{z.style.borderColor=ne,z.style.boxShadow=`0 0 0 3px ${ne}1a`}),z.addEventListener("blur",()=>{z.style.borderColor="rgba(255,255,255,0.08)",z.style.boxShadow="none"}),z.addEventListener("keydown",e=>{(e.ctrlKey||e.metaKey)&&e.key==="Enter"&&(e.preventDefault(),a())}),z.addEventListener("input",()=>{const e=n.getElementById("panel-duplicate-alert");e&&(e.style.display="none"),xt&&Pt(!0)}),z.addEventListener("paste",e=>{var s,u;const t=(s=e.clipboardData)==null?void 0:s.items;if(t&&t.length>0){for(let m=0;m<t.length;m++)if(t[m].type&&t[m].type.startsWith("image/")){const O=t[m].getAsFile();if(O){e.preventDefault(),e.stopPropagation(),Et(O);return}}}const o=(u=e.clipboardData)==null?void 0:u.files;if(o&&o.length>0){for(let m=0;m<o.length;m++)if(o[m].type&&o[m].type.startsWith("image/")){e.preventDefault(),e.stopPropagation(),Et(o[m]);return}}}),["dragenter","dragover"].forEach(e=>{z.addEventListener(e,t=>{t.preventDefault(),t.stopPropagation(),z.classList.add("is-dragover")})}),["dragleave","drop"].forEach(e=>{z.addEventListener(e,t=>{t.preventDefault(),t.stopPropagation(),z.classList.remove("is-dragover")})}),z.addEventListener("drop",e=>{var o;const t=(o=e.dataTransfer)==null?void 0:o.files;if(t&&t.length>0){for(let s=0;s<t.length;s++)if(t[s].type&&t[s].type.startsWith("image/")){Et(t[s]);return}}})),fe==null||fe.addEventListener("paste",e=>{var t;if(e.target!==z){const o=(t=e.clipboardData)==null?void 0:t.items;if(o&&o.length>0){for(let s=0;s<o.length;s++)if(o[s].type&&o[s].type.startsWith("image/")){const u=o[s].getAsFile();if(u){e.preventDefault(),e.stopPropagation(),Et(u);return}}}}});const Mt={"rev-name":"name","rev-phone":"phone","rev-code":"orderCode","rev-address":"address","rev-cod":"codAmount"};Object.keys(Mt).forEach(e=>{const t=n.getElementById(e);if(!t)return;const o=()=>{var s;if(typeof S=="function"){const u=Mt[e];let m=t.textContent.trim(),O=m;u==="codAmount"?O=parseInt(m.replace(/\D/g,""),10)||0:u==="orderCode"&&(typeof getCurrentPlatform=="function"?((s=getCurrentPlatform())==null?void 0:s.id)||getCurrentPlatform():"vnpost")==="vnpost"&&m&&/\d/.test(m)&&(O=zt(m),t.textContent!==O&&(t.textContent=O));try{const W=globalThis.__AF_INITIAL_PARSED_DATA__&&globalThis.__AF_INITIAL_PARSED_DATA__[u]||"";if(W&&String(W).trim()!==String(O).trim()&&typeof AddressLearning<"u"&&typeof AddressLearning.recordUserCorrection=="function"){const D=globalThis.__AF_RAW_ORDER_INPUT__||(n.getElementById("rawOrderText")?n.getElementById("rawOrderText").value:""),U=globalThis.parsedDataStore&&globalThis.parsedDataStore.phone||"";AddressLearning.recordUserCorrection({field:u,originalValue:W,correctedValue:O,rawText:D,phone:U}).catch(()=>{})}}catch{}Promise.resolve(S(u,O)).finally(()=>lt(globalThis.parsedDataStore))}};t.addEventListener("blur",o),t.addEventListener("input",()=>{if(globalThis.parsedDataStore){const s=Mt[e];let u=t.textContent.trim(),m=u;s==="codAmount"&&(m=parseInt(u.replace(/\D/g,""),10)||0),globalThis.parsedDataStore[s]=m,lt(globalThis.parsedDataStore)}}),t.addEventListener("keydown",s=>{s.key==="Enter"&&(s.preventDefault(),t.blur())})});const De=n.getElementById("rev-fee");De&&!De.__af_fee_bound&&(De.__af_fee_bound=!0,De.style.cursor="pointer",De.title="Bấm để đổi Thu cước (CÓ: Người nhận trả / KHÔNG: Shop trả)",De.addEventListener("click",()=>{if(!globalThis.parsedDataStore)return;const e=!globalThis.parsedDataStore.collectFee;globalThis.parsedDataStore.collectFee=e,De.textContent=e?"CÓ":"KHÔNG",De.classList.toggle("fee-status--yes",e),De.classList.toggle("fee-status--no",!e),typeof S=="function"&&Promise.resolve(S("collectFee",e)).finally(()=>lt(globalThis.parsedDataStore)),typeof showVnpostToast=="function"&&showVnpostToast(`Đã chuyển Thu cước sang: ${e?"CÓ (Người nhận trả)":"KHÔNG (Shop trả)"}`,"info")}));const Vt=n.getElementById("vnpost-btn-minimize");Vt.addEventListener("click",e=>{if(e.stopPropagation(),c.classList.contains("panel-docked")){yt(c,te,ee,"docked",{collapsed:!0}),Ue.set({panel_display_mode:"docked",panel_dock_collapsed:!0,panelMinimized:!1});return}c.classList.add("minimized"),Vt.innerHTML=F.maximize,Ue.set({panel_display_mode:"floating",panelMinimized:!0})}),c.addEventListener("click",e=>{c.classList.contains("panel-floating")&&c.classList.contains("minimized")&&(c.classList.remove("minimized"),Vt.innerHTML=F.minimize,Ue.set({panel_display_mode:"floating",panelMinimized:!1}))});const Me=n.getElementById("vnpost-api-status");if(Me){let s=function(m=!1){return typeof OrderStorage<"u"?OrderStorage.getCacheValue("activeShop")?(Me.innerHTML=F.apiOk,Me.title="AI Gateway: Đã kết nối",o&&(clearInterval(o),o=null),!0):(m?(Me.innerHTML=F.apiWarning,Me.title="Chưa chọn Shop — không thể dùng AI"):(Me.innerHTML=F.apiWaiting,Me.title="Đang kiểm tra kết nối AI Gateway..."),!1):(Me.innerHTML=F.apiUnknown,Me.title="Không thể kiểm tra",o&&(clearInterval(o),o=null),!0)};var H=s;let e=0;const t=30;let o=null;s(!1)||(o=setInterval(()=>{e++,(s(e>=t)||e>=t)&&o&&(clearInterval(o),o=null)},300)),typeof chrome<"u"&&chrome.storage&&chrome.storage.onChanged&&chrome.storage.onChanged.addListener((m,O)=>{const W=Object.keys(m).some(D=>D.startsWith("groqApiKey")||D.startsWith("activeShop"));O==="local"&&W&&(o&&(clearInterval(o),o=null),s(!0))})}(function(){const t=n.getElementById("panel-device-name");if(typeof FirebaseCloud>"u")return;const o=()=>{try{let s=FirebaseCloud.deviceName||"";if(!s||s==="Máy không tên"||s.startsWith("dev_")){let u=!1;try{u=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}u&&chrome.storage&&chrome.storage.local&&chrome.storage.local.get(["fbDeviceName"],m=>{chrome.runtime&&chrome.runtime.lastError||m&&m.fbDeviceName&&m.fbDeviceName!=="Máy không tên"&&!m.fbDeviceName.startsWith("dev_")&&t&&(t.textContent="💻 "+m.fbDeviceName,t.style.display="inline")});return}t&&(t.textContent="💻 "+s,t.style.display="inline")}catch{}};(async()=>{try{if(!FirebaseCloud.isConnected){await FirebaseCloud.signIn();try{await FirebaseCloud.registerDevice()}catch{}}o()}catch{}})(),typeof chrome<"u"&&chrome.storage&&chrome.storage.onChanged.addListener(s=>{s.fbDeviceName&&o()})})()}catch(_){console.error(_)}}function At(i,a){if(typeof window>"u"||!i||!a)return;let r=0,p=0,E=0,h=0;i.addEventListener("mousedown",L=>{i.classList.contains("panel-floating")&&i.classList.contains("minimized")&&S(L)}),a.onmousedown=function(L){i.classList.contains("panel-floating")&&(L.target.id==="vnpost-btn-minimize"||L.target.id==="vnpost-btn-settings"||L.target.id==="vnpost-btn-theme"||L.target.id==="vnpost-btn-dock-toggle"||S(L))};function S(L){L=L||window.event;const B=L.clientX,f=L.clientY;let k=!1;E=L.clientX,h=L.clientY,document.onmouseup=function(T){document.onmouseup=null,document.onmousemove=null,k&&i.classList.contains("minimized")&&(T.stopPropagation(),T.preventDefault()),k&&i.classList.contains("panel-floating")&&Ue.set({panel_float_position:{top:i.offsetTop,left:i.offsetLeft}})},document.onmousemove=function(T){T=T||window.event,T.preventDefault(),Math.sqrt(Math.pow(T.clientX-B,2)+Math.pow(T.clientY-f,2))>4&&(k=!0),r=E-T.clientX,p=h-T.clientY,E=T.clientX,h=T.clientY;let $=i.offsetTop-p,q=i.offsetLeft-r;const l=window.innerHeight-50,d=window.innerWidth-50;$<0&&($=0),$>l&&($=l),q<0&&(q=0),q>d&&(q=d),i.style.top=$+"px",i.style.left=q+"px",i.style.right="auto"}}}function Gt(i,a={}){const r=b("rev-ai-confidence");if(r){if(i==="hidden"){r.style.display="none";return}if(r.style.display="inline-flex",i==="verifying")r.className="ai-confidence-badge verifying",r.textContent="⏳ AI đang thẩm định...",r.title="AI đang đối soát dữ liệu đơn hàng trong nền";else if(i==="verified"){const p=a.score||98;a.optimized||a.corrections&&a.corrections.length>0?(r.className="ai-confidence-badge optimized",r.textContent=`✨ Đã tối ưu (${p}%)`,r.title=`Độ tin cậy: ${p}%
AI đã hiệu chỉnh thông tin:
`+(a.corrections||[]).join(`
`)):(r.className="ai-confidence-badge high",r.textContent=`🛡️ Tin cậy ${p}% (Khớp chuẩn)`,r.title=`Độ tin cậy: ${p}%
Mọi trường thông tin đã được đối soát khớp với quy tắc`)}else if(i==="review_needed"){const p=a.score||70;r.className="ai-confidence-badge medium",r.textContent=`⚠️ Tin cậy ${p}% (Xem lại)`,r.title=`Độ tin cậy: ${p}%
Cần kiểm tra lại một số trường thông tin`}else i==="offline"&&(r.className="ai-confidence-badge offline",r.textContent="⚡ Cục bộ (Chưa qua AI)",r.title="Dữ liệu bóc tách cục bộ (chưa qua thẩm định AI)")}}globalThis.updateAiConfidenceBadge=Gt;function lt(i){const a=b("order-readiness-bar"),r=b("readiness-text");if(!a||!r)return;let p=b("readiness-confidence-badge");!p&&a&&(p=document.createElement("span"),p.id="readiness-confidence-badge",p.className="readiness-confidence-badge",a.appendChild(p));const E=[b("btnFillVNPost"),b("btnFillJT")].filter(Boolean),h=b("btnSaveOrder"),S=b("btnAiVerify"),L=b("panel-empty-state"),B=b("panel-validation-error"),f=b("panel-validation-checklist"),k=b("panel-validation-message"),T=g=>{E.forEach(c=>{c.disabled=!g}),h&&(h.disabled=!g),S&&(S.disabled=!g,S.style.display=g?"inline-flex":"none")};if(!i){a.className="order-readiness-bar readiness-idle",r.textContent="○ Chờ bóc tách nội dung đơn",p&&(p.style.display="none"),S&&(S.disabled=!0,S.style.display="none"),T(!1),L&&(L.hidden=!1),B&&(B.hidden=!0);return}if(S&&(S.style.display="inline-flex"),p){const g=i.confidence;if(g&&typeof g.score=="number"){p.style.display="inline-flex",p.className=`readiness-confidence-badge confidence-${g.level||"medium"}`;const c=g.level==="high"?"🛡️":g.level==="medium"?"⚡":"⚠️",oe=g.level==="high"?"Tin cậy":g.level==="medium"?"Tương đối":"Xem lại";p.textContent=`${c} ${oe} ${g.score}%`,p.title=`Độ tin cậy bóc tách: ${g.score}%
`+(g.reasons||[]).join(`
`)}else p.style.display="none"}const H=!!(i.name&&i.name.trim()&&i.name!=="không tìm thấy"),q=(i.phone||"").replace(/\D/g,"").length>=9,l=!!(i.address&&i.address.trim()&&i.address!=="không tìm thấy"),d=!!b("rev-phone-warn"),_=i&&i.rawText||(b("order-raw-input")?b("order-raw-input").value:"");let A=null;typeof OrderValidator<"u"&&typeof OrderValidator.auditCOD=="function"&&(A=OrderValidator.auditCOD(i,_));const y=A?A.canProceed:Number(i.codAmount||0)>0||!!i.codExplicitZero,n=[{label:"Khách hàng",valid:H,target:"rev-name"},{label:"Số điện thoại",valid:q,target:"rev-phone"},{label:"Địa chỉ",valid:l,target:"rev-address"},{label:"COD",valid:y,target:"rev-cod"}],P=n.filter(g=>!g.valid);if(L&&(L.hidden=!0),n.forEach(g=>{var c;return(c=b(g.target))==null?void 0:c.classList.toggle("is-invalid",!g.valid)}),P.length){a.className="order-readiness-bar readiness-error",r.textContent=A&&!y&&P.length===1?A.status==="CRITICAL_MISSING_COD"?"🚨 Đơn thô có COD nhưng chưa nhập COD":"⚠️ Đơn hàng chưa có tiền COD":"⚠ Cần kiểm tra thông tin bắt buộc",T(!1),B&&(B.hidden=!1),f&&(f.innerHTML=n.map(g=>`<span class="${g.valid?"is-valid":"is-missing"}">${g.valid?"✓":"✕"} ${g.label}</span>`).join("")),k&&(A&&A.status==="CRITICAL_MISSING_COD"?k.textContent=`🚨 NGUY HIỂM: Đơn thô có COD ${A.codRaw.toLocaleString("vi-VN")} đ nhưng form đang là 0đ!`:A&&A.status==="NO_COD_WARNING"&&P.length===1?k.textContent="⚠️ Đơn hàng chưa có tiền COD. Vui lòng nhập số tiền hoặc xác nhận đơn 0đ.":k.textContent=P.map(g=>g.label).join(", ")+" chưa được nhận diện.");return}if(B&&(B.hidden=!0),T(!0),d){a.className="order-readiness-bar readiness-warn",r.textContent="⚠️ CẢNH BÁO: SĐT BOM HÀNG";return}H&&q&&l?(a.className="order-readiness-bar readiness-ready",r.textContent="🟢 SẴN SÀNG NHẬP ĐƠN"):!q||!l?(a.className="order-readiness-bar readiness-error",r.textContent="🔴 THIẾU THÔNG TIN: "+(q?"Địa chỉ":"SĐT")):(a.className="order-readiness-bar readiness-warn",r.textContent="🟡 CẦN KIỂM TRA LẠI THÔNG TIN")}function ln(){requestAnimationFrame(()=>{const i=b("rev-name");i&&(i.innerHTML='<span class="skeleton" style="width: 70%; height: 14px;">&nbsp;</span>');const a=b("rev-phone");a&&(a.innerHTML='<span class="skeleton" style="width: 50%; height: 14px;">&nbsp;</span>');const r=b("rev-phone-warn");r&&r.remove();const p=b("rev-code");p&&(p.innerHTML='<span class="skeleton" style="width: 55%; height: 14px;">&nbsp;</span>');const E=b("rev-address");E&&(E.innerHTML='<span class="skeleton" style="width: 90%; height: 14px;">&nbsp;</span>');const h=b("rev-cod");h&&(h.innerHTML='<span class="skeleton" style="width: 40%; height: 18px;">&nbsp;</span>');const S=b("rev-fee");S&&(S.innerHTML='<span class="skeleton" style="width: 35%; height: 14px;">&nbsp;</span>');const L=b("review-panel");L&&(L.style.display="none");const B=b("panel-empty-state"),f=b("panel-validation-error"),k=b("panel-duplicate-alert");B&&(B.hidden=!0),f&&(f.hidden=!0),k&&(k.style.display="none"),[b("btnFillVNPost"),b("btnFillJT"),b("btnSaveOrder"),b("btnAiVerify")].filter(Boolean).forEach($=>{$.disabled=!0});const T=b("order-readiness-bar"),H=b("readiness-text");T&&H&&(T.className="order-readiness-bar readiness-idle",H.textContent="⏳ Đang phân tích dữ liệu...")})}function dn(i={}){return new Promise(a=>{const{carrierData:r=null,panelData:p=null,orderData:E={},rawText:h="",platform:S="vnpost",onConfirm:L,onCancel:B,onUpdateCOD:f,onUpdateCollectFee:k}=i;let T=document.getElementById("vnpost-autofill-shadow-host");!T&&typeof document<"u"&&document.body&&(T=document.createElement("div"),T.id="vnpost-autofill-shadow-host",document.body.appendChild(T));let H=T&&T.shadowRoot?T.shadowRoot:T&&T.attachShadow?T.attachShadow({mode:"open"}):null;if(H&&H.querySelector&&!H.querySelector("#vnpost-shadow-style")){const v=document.createElement("style");v.id="vnpost-shadow-style",v.textContent=typeof PANEL_CSS<"u"?PANEL_CSS:"",H.appendChild(v)}if(H||(H=typeof document<"u"&&document.body?document.body:null),!H){a({confirmed:!0,orderData:r||E});return}const $=(H.getElementById?H.getElementById("af-order-approval-modal"):null)||(H.querySelector?H.querySelector("#af-order-approval-modal"):null)||(typeof document<"u"&&document.getElementById?document.getElementById("af-order-approval-modal"):null);$&&$.remove();const q=r||E||{},l=p||globalThis.parsedDataStore||globalThis.__AF_LAST_FILLED_ORDER__||{};let d={...q};const _=Number(d.codAmount||0),A=Number(l.codAmount!==void 0?l.codAmount:0);_===0&&A>0&&!l.codExplicitZero&&(d.codAmount=A);let y=!!(d.codExplicitZero||l.codExplicitZero),n=!1;function P(){const v=Number(d.codAmount||0),N=Number(l.codAmount!==void 0?l.codAmount:0),V=!!(l&&(l.name||l.phone||l.codAmount!==void 0||l.orderCode));let Z=typeof OrderValidator<"u"&&OrderValidator.readVietnameseCurrency?OrderValidator.readVietnameseCurrency(v):v.toLocaleString("vi-VN")+" đ";if(V&&(N>0||l.codExplicitZero)){if(v===N)return{status:"MATCH",level:"success",badge:"✓ KHỚP HOÀN TOÀN",title:"Tiền thu hộ khớp 100%",message:`Tiền COD trên Form Bưu Điện trùng khớp 100% với Panel Auto Fill (${v.toLocaleString("vi-VN")} đ).`,canProceed:!0,suggestedCod:null,codForm:v,codPanel:N,spelledOutWords:Z,hasPanelData:!0};{const G=Math.abs(v-N);return{status:"MISMATCH",level:"danger",badge:`🚨 LỆCH TIỀN (${G.toLocaleString("vi-VN")} đ)`,title:"CẢNH BÁO LỆCH TIỀN COD",message:`Trên Form Bưu Điện đang là ${v.toLocaleString("vi-VN")} đ, lệch ${G.toLocaleString("vi-VN")} đ so với Panel (${N.toLocaleString("vi-VN")} đ). Hãy kiểm tra hoặc bấm đồng bộ bên dưới!`,canProceed:y,suggestedCod:N,codForm:v,codPanel:N,spelledOutWords:Z,hasPanelData:!0}}}return v===0&&!y?{status:"NO_COD_WARNING",level:"warning",badge:"⚠️ CHƯA CÓ TIỀN COD",title:"Đơn hàng chưa có tiền thu hộ (0đ)",message:"Form bưu điện đang có COD = 0đ. Nếu khách đã chuyển khoản trước hoặc quà tặng, hãy bấm Xác nhận đơn 0đ.",canProceed:!1,suggestedCod:N>0?N:null,codForm:0,codPanel:N,spelledOutWords:"Không đồng (0 đ)",hasPanelData:V}:typeof OrderValidator<"u"&&typeof OrderValidator.auditCOD=="function"?{...OrderValidator.auditCOD(d,h,{userConfirmedZero:y}),codPanel:N,hasPanelData:V}:{status:"VALID_MATCH",level:"success",badge:"✓ COD HỢP LỆ",title:"Số tiền COD hợp lệ",message:`Đã nhập tiền COD hợp lệ (${v.toLocaleString("vi-VN")} đ).`,canProceed:!0,suggestedCod:null,codForm:v,codPanel:N,spelledOutWords:Z,hasPanelData:V}}function g(v,N,V="text"){const Z=String(v||"").trim(),G=String(N||"").trim();if(!Z||!G||Z==="—"||G==="—"||Z==="không tìm thấy"||G==="không tìm thấy")return!0;if(V==="phone"){const R=Z.replace(/\D/g,""),J=G.replace(/\D/g,"");return R===J||R.length>=9&&J.length>=9&&(R.endsWith(J)||J.endsWith(R))}if(V==="code")return Z.toLowerCase().replace(/[^a-z0-9]/g,"")===G.toLowerCase().replace(/[^a-z0-9]/g,"");if(V==="address"){const R=Z.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d"),J=G.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");return R===J||R.includes(J)||J.includes(R)}if(V==="note"){const R=Z.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d"),J=G.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");if(R===J||R.includes(J)||J.includes(R))return!0;const w=R.replace(/^(?:don\s*hang|don|ma\s*don)\s*:\s*[a-z0-9._-]+\s*/i,"").trim(),x=J.replace(/^(?:don\s*hang|don|ma\s*don)\s*:\s*[a-z0-9._-]+\s*/i,"").trim();return w===x||w&&x&&(w.includes(x)||x.includes(w))}const ee=Z.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d"),ie=G.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");return ee===ie}const c={shield:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>',close:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',user:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',phone:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',location:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',map:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',tag:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',box:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',scale:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></svg>',creditCard:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',note:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',zap:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',truck:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="13" x="1" y="5" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',pin:'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>',edit:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',fileText:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>',check:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',alert:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'};function oe(v){return v.includes("Người nhận")?c.user:v.includes("Số điện thoại")||v.includes("SĐT")?c.phone:v.includes("Địa chỉ")?c.location:v.includes("Địa giới")?c.map:v.includes("Mã đơn")||v.includes("SKU")?c.tag:v.includes("hàng hóa")?c.box:v.includes("Khối lượng")?c.scale:v.includes("trả cước")?c.creditCard:v.includes("Ghi chú")?c.note:v.includes("Nguồn")?c.zap:c.pin}function ne(v){const N=String(v||"").trim(),V=N.replace(/\D/g,"");return V.length===10?`${V.slice(0,4)} ${V.slice(4,7)} ${V.slice(7)}`:N||"—"}function pe(v,N,V,Z,G=!1,ee=null){const ie=N&&N!=="không tìm thấy"?N:"—",R=V&&V!=="không tìm thấy"?V:"—",J=ee||(Z?`<span class="af-compare-pill-match">${c.check} Khớp</span>`:`<span class="af-compare-pill-mismatch">${c.alert} Khác biệt</span>`),w=G?`<div class="af-address-cell-box">${ie}</div>`:`<div class="af-text-cell-wrap">${ie}</div>`,x=G?`<div class="af-address-cell-box panel-addr">${R}</div>`:`<div class="af-text-cell-wrap">${R}</div>`,I=oe(v);return`
          <div class="af-compare-row ${Z?"is-match":"is-mismatch"} ${G?"row-address":""}">
            <div class="af-compare-cell-label" title="${v}">
              <span class="af-field-icon">${I}</span>
              <span class="af-field-name">${v}</span>
            </div>
            <div class="af-compare-cell cell-carrier ${G?"highlight-address":""}" title="Form Bưu Điện: ${ie}">${w}</div>
            <div class="af-compare-cell cell-panel ${G?"highlight-address":""}" title="Panel Auto Fill: ${R}">${x}</div>
            <div class="af-compare-cell-status">${J}</div>
          </div>
        `}let M=P();const Q=document.createElement("div");Q.id="af-order-approval-modal",Q.className="af-approval-overlay";function he(){M=P();const v=ft(S),N=typeof detectCarrierAccount=="function"?detectCarrierAccount(v.id):"",V=d.shopName||(typeof _lastShopName<"u"?_lastShopName:"")||"",Z=Number(d.codAmount||0).toLocaleString("vi-VN")+" đ",G=M.hasPanelData?M.codPanel>0?Number(M.codPanel).toLocaleString("vi-VN")+" đ":l.codExplicitZero?"0 đ (Xác nhận)":"0 đ":M.codRaw>0?Number(M.codRaw).toLocaleString("vi-VN")+" đ":"Chưa có",ee=g(d.name,l.name,"name"),ie=g(d.phone,l.phone,"phone"),R=g(d.address,l.address,"address"),J=g(d.orderCode,l.orderCode,"code"),w=v.id==="jt",x=Number(d.weightGrams||d.weight||0);let I=0;w?l.defaultWeightJt&&Number(l.defaultWeightJt)>0?I=Number(l.defaultWeightJt):l.weightGrams&&Number(l.weightGrams)>0?I=Number(l.weightGrams)>=10?Number(l.weightGrams)/1e3:Number(l.weightGrams):l.weight&&Number(l.weight)>0?I=Number(l.weight)>=10?Number(l.weight)/1e3:Number(l.weight):l.defaultWeightVnpost&&Number(l.defaultWeightVnpost)>0&&(I=Number(l.defaultWeightVnpost)>=10?Number(l.defaultWeightVnpost)/1e3:Number(l.defaultWeightVnpost)):I=Number(l.weightGrams||l.defaultWeightVnpost||l.weight||0);const K=x>0&&w?x>=100?Math.round(x):Math.round(x*1e3):Math.round(x),ke=I>0&&w?I>=100?Math.round(I):Math.round(I*1e3):Math.round(I),Be=w?x>0?x<100?`${x} kg`:`${x/1e3} kg`:"0.2 kg":x>0?`${x} g`:"200 g",Se=w?I>0?I<100?`${I} kg`:`${I/1e3} kg`:"0.2 kg":I>0?`${I} g`:"200 g",_e=K>0&&ke>0?Math.abs(K-ke)<=1:!0;let ye=String(d.notes||d.extraNote||"").trim();const ue=String(l.notes||l.extraNote||"").trim(),Ee=String(d.orderCode||l.orderCode||"").trim();!ye&&w&&d.productItem&&ue&&(g(d.productItem,ue,"note")||d.productItem.toLowerCase().includes(ue.toLowerCase()))&&(ye=ue);const dt=!!(Ee&&ye&&(ye.toLowerCase()===`đơn hàng: ${Ee.toLowerCase()}`||ye.toLowerCase()===`đơn: ${Ee.toLowerCase()}`||ye.toLowerCase().replace(/\s+/g,"")===`đơnhàng:${Ee.toLowerCase().replace(/\s+/g,"")}`||ye.toLowerCase().includes(Ee.toLowerCase()))&&(!ue||ue.toLowerCase()===Ee.toLowerCase()||ue==="—"));let Pe=!1,We=null,et=ye||"—",tt=ue||"—";dt?(Pe=!0,tt=ue||`Tự sinh theo mã đơn (${Ee})`,We=`<span class="af-compare-pill-compatible">${c.zap} Tự sinh theo mã</span>`):!ye&&!ue?(Pe=!0,et="—",tt="—"):ye&&ue&&(Pe=g(ye,ue,"note"));const z=l.addressParts||{};let we=l.street||z.street||"",Te=l.ward||z.ward||"",Ne=l.district||z.district||"",xe=l.province||z.province||"";if(!Te&&!Ne&&!xe&&typeof globalThis.AddressParser<"u"&&globalThis.AddressParser.parse)try{const se=globalThis.AddressParser.parse(d.address||l.address||"");se&&(we=se.street||we,Te=se.ward||Te,Ne=se.district||Ne,xe=se.province||xe)}catch{}Q.innerHTML=`
          <div class="af-approval-card" role="dialog" aria-modal="true" aria-labelledby="af-approval-title">
            <div class="af-approval-header">
              <div class="af-approval-title-group">
                <div class="af-header-shield-wrap">
                  <span class="af-header-shield-icon">${c.shield}</span>
                </div>
                <div class="af-title-text-wrap">
                  <div class="af-title-row">
                    <h3 id="af-approval-title">XÉT DUYỆT & ĐỐI CHIẾU ĐƠN HÀNG</h3>
                    <span class="af-badge-carrier ${v.id==="jt"?"carrier-jt":"carrier-vnpost"}">
                      <span class="af-carrier-indicator"></span>${v.title||"VNPost"}
                    </span>
                  </div>
                  <div class="af-approval-meta-row">
                    ${N?`
                      <span class="af-badge-account" title="Tài khoản bưu điện đang đăng nhập">
                        <span class="af-badge-account-icon">${c.user}</span>
                        <span class="af-badge-account-label">Tài khoản:</span>
                        <strong class="af-badge-account-name">${N}</strong>
                      </span>
                    `:""}
                    ${V?`<span class="af-approval-pill pill-shop" title="Cửa hàng"><span class="pill-dot"></span>Shop: <strong>${V}</strong></span>`:""}
                    ${d.orderCode?`<span class="af-approval-pill af-pill-code" title="Mã đơn hàng SKU"><span class="af-pill-lbl">Mã:</span> <strong class="af-pill-val">${d.orderCode}</strong></span>`:""}
                  </div>
                </div>
              </div>
              <button type="button" class="af-approval-close-btn" id="modal-close-icon-btn" title="Đóng (Esc)">${c.close}</button>
            </div>

            <div class="af-approval-body-grid">
              <!-- CỘT TRÁI: BẢNG ĐỐI CHIẾU CHI TIẾT TẤT CẢ CÁC TRƯỜNG -->
              <div class="af-approval-left-col">
                <div class="af-review-section-title">
                  <span class="af-table-title-icon">${c.map}</span>
                  <span>BẢNG ĐỐI CHIẾU CHI TIẾT ĐƠN HÀNG (Form bưu điện ⟷ Panel Auto Fill)</span>
                </div>
                <div class="af-compare-container">
                  <div class="af-compare-header">
                    <div class="af-compare-col-th field-name">Trường thông tin</div>
                    <div class="af-compare-col-th carrier">Form Bưu Điện (${v.title||"VNPost"})</div>
                    <div class="af-compare-col-th panel">Panel Auto Fill</div>
                    <div class="af-compare-col-th status-col">Trạng thái</div>
                  </div>

                  <div class="af-compare-list">
                    <!-- NHÓM 1: THÔNG TIN KHÁCH HÀNG & ĐỊA CHỈ PHÁT -->
                    <div class="af-compare-group-header customer">
                      <span class="af-group-icon">${c.user}</span>
                      <span class="af-group-title">1. Thông tin người nhận & Địa chỉ phát</span>
                      <span class="af-group-badge">Trọng yếu</span>
                    </div>

                    ${pe("Người nhận",d.name,l.name,ee)}
                    ${pe("Số điện thoại",ne(d.phone),ne(l.phone),ie)}
                    ${pe("Địa chỉ",d.address,l.address,R,!0)}
                    
                    ${xe||Ne||Te||we?`
                      <div class="af-compare-row is-match row-geo">
                        <div class="af-compare-cell-label" title="Địa giới hành chính nhận diện (Panel)">
                          <span class="af-field-icon">${c.map}</span>
                          <span class="af-field-name">Địa giới hành chính</span>
                        </div>
                        <div class="af-compare-cell cell-carrier geo-hint">
                          <span class="af-geo-carrier-note">Bưu điện tự đối chiếu tọa độ</span>
                        </div>
                        <div class="af-compare-cell cell-panel">
                          <div class="af-address-breakdown">
                            ${we?`<span class="af-address-sub-pill pill-street" title="Số nhà / Đường"><span class="pill-tag">Đường:</span> <strong class="pill-val">${we}</strong></span>`:""}
                            ${Te?`<span class="af-address-sub-pill pill-ward" title="Xã / Phường"><span class="pill-tag">Xã/Phường:</span> <strong class="pill-val">${Te}</strong></span>`:""}
                            ${Ne?`<span class="af-address-sub-pill pill-district" title="Quận / Huyện"><span class="pill-tag">Quận/Huyện:</span> <strong class="pill-val">${Ne}</strong></span>`:""}
                            ${xe?`<span class="af-address-sub-pill pill-province" title="Tỉnh / Thành phố"><span class="pill-tag">Tỉnh/TP:</span> <strong class="pill-val">${xe}</strong></span>`:""}
                          </div>
                        </div>
                        <div class="af-compare-cell-status"><span class="af-compare-pill-match">${c.check} Chuẩn</span></div>
                      </div>
                    `:""}

                    <!-- NHÓM 2: BƯU KIỆN & HÀNG HÓA -->
                    <div class="af-compare-group-header package">
                      <span class="af-group-icon">${c.box}</span>
                      <span class="af-group-title">2. Chi tiết bưu kiện & Hàng hóa</span>
                      <span class="af-group-badge">Bưu kiện</span>
                    </div>

                    ${d.orderCode||l.orderCode?pe("Mã đơn (SKU)",d.orderCode,l.orderCode,J):""}
                    
                    ${(()=>{const se=String(d.goodsName||d.productItem||"").trim(),vt=String(l.goodsName||l.productItem||"").trim(),Le=String(d.orderCode||l.orderCode||"").trim();let nt=se||"— (Mặc định hệ thống)",$e=vt;$e||(se&&Le&&g(se,Le,"code")?$e=Le:$e=l.defaultGoodsName||"Hàng hóa");let ze=!1;return(!se&&!$e||g(se,$e,"text")||Le&&(g(se,Le,"code")||se.includes(Le))||!se||/^(?:hàng hóa|hang hoa)$/i.test(se)||/^(?:hàng hóa|hang hoa)$/i.test($e))&&(ze=!0),pe("Tên hàng hóa",nt,$e||"—",ze)})()}
                    
                    ${pe("Khối lượng",Be,Se,_e)}

                    <!-- NHÓM 3: CƯỚC PHÍ & VẬN CHUYỂN -->
                    <div class="af-compare-group-header service">
                      <span class="af-group-icon">${c.truck}</span>
                      <span class="af-group-title">3. Cước phí & Ghi chú giao hàng</span>
                      <span class="af-group-badge">Vận hành</span>
                    </div>
                    
                    ${pe("Người trả cước",d.collectFee?"Người nhận trả cước":"Shop trả cước",l.collectFee?"Người nhận trả cước":"Shop trả cước",!!d.collectFee==!!l.collectFee,!1,!!d.collectFee!=!!l.collectFee?`
                        <button type="button" class="af-compare-pill-action" id="modal-sync-fee-btn" title="Bấm để đồng bộ người trả cước theo Panel Auto Fill">
                          ${c.zap} Đồng bộ sang ${l.collectFee?"Người nhận trả":"Shop trả"}
                        </button>
                      `:null)}
                    
                    ${pe("Ghi chú phát",et,tt,Pe,!1,We)}

                    ${pe("Nguồn gốc tạo đơn",d.source==="MANUAL"?"Nhập thủ công":"Tách đơn AI (Auto Fill)","Tách đơn AI (Auto Fill)",!0)}
                  </div>
                </div>
              </div>

              <!-- CỘT PHẢI: TIÊU ĐIỂM TIỀN COD & THAO TÁC -->
              <div class="af-approval-right-col">
                <div class="af-hero-cod level-${M.level}">
                  <div class="af-hero-cod-top">
                    <span class="af-hero-cod-label">${c.creditCard} TIỀN THU HỘ (COD)</span>
                    <span class="af-hero-cod-badge">${M.badge}</span>
                  </div>

                  <div class="af-hero-cod-center">
                    <div class="af-hero-cod-amount" id="modal-hero-cod-amount">${Z}</div>
                    <div class="af-hero-cod-words" id="modal-hero-cod-words">${M.spelledOutWords}</div>
                  </div>

                  <div class="af-cod-compare-grid">
                    <div class="af-cod-compare-col ${Z===G?"is-matched":""}">
                      <div class="af-cod-source-header">
                        <span class="af-cod-dot carrier-dot"></span>
                        <span class="af-cod-compare-title">Form Bưu Điện</span>
                      </div>
                      <span class="af-cod-compare-val">${Z}</span>
                    </div>
                    <div class="af-cod-compare-divider">
                      <span class="af-cod-comp-sign">${Z===G?"=":"≠"}</span>
                    </div>
                    <div class="af-cod-compare-col ${Z===G?"is-matched":""}">
                      <div class="af-cod-source-header">
                        <span class="af-cod-dot panel-dot"></span>
                        <span class="af-cod-compare-title">Panel Auto Fill</span>
                      </div>
                      <span class="af-cod-compare-val">${G}</span>
                    </div>
                  </div>

                  <div class="af-cod-alert-box" id="modal-cod-alert-box">
                    <span class="af-alert-icon-wrap">${M.level==="danger"||M.level==="warning"?c.alert:c.check}</span>
                    <div class="af-alert-text">
                      <strong class="af-alert-title">${M.title}</strong>
                      <span class="af-alert-msg">${M.message}</span>
                    </div>
                  </div>

                  ${n?`
                    <div class="af-inline-cod-edit">
                      <input type="text" class="af-inline-cod-input" id="modal-inline-cod-input" placeholder="Nhập số tiền COD (ví dụ: 350000)" value="${d.codAmount||""}" />
                      <div class="af-inline-cod-btns">
                        <button type="button" class="af-quick-btn af-quick-btn-apply" id="modal-inline-cod-save-btn">Lưu số tiền</button>
                        <button type="button" class="af-quick-btn af-quick-btn-edit" id="modal-inline-cod-cancel-btn">Hủy</button>
                      </div>
                    </div>
                  `:`
                    <div class="af-cod-quick-actions">
                      ${M.suggestedCod&&M.suggestedCod>0&&M.suggestedCod!==Number(d.codAmount||0)?`
                        <button type="button" class="af-quick-btn af-quick-btn-apply" id="modal-quick-apply-panel-btn">
                          ${c.zap} Đồng bộ ${M.suggestedCod.toLocaleString("vi-VN")} đ từ Panel sang Form
                        </button>
                      `:""}

                      ${(Number(d.codAmount||0)===0||M.status==="NO_COD_WARNING")&&!y?`
                        <button type="button" class="af-quick-btn af-quick-btn-zero" id="modal-quick-confirm-zero-btn">
                          ${c.check} Xác nhận đơn 0đ (Khách chuyển khoản / Quà tặng)
                        </button>
                      `:""}

                      <button type="button" class="af-quick-btn af-quick-btn-edit" id="modal-quick-edit-btn">
                        ${c.edit} Sửa số tiền COD
                      </button>
                    </div>
                  `}
                </div>

                ${h?`
                  <details class="af-raw-preview-details">
                    <summary>
                      <span class="raw-summary-left">${c.fileText} Xem lại nội dung đơn thô gốc</span>
                      <span class="raw-summary-arrow">▾</span>
                    </summary>
                    <div class="af-raw-preview-content">${h}</div>
                  </details>
                `:""}
              </div>
            </div>

            <!-- FOOTER NÚT BẤM CHUẨN UX/UI -->
            <div class="af-modal-actions">
              <div class="af-footer-summary">
                <span class="af-pulse-dot ${M.canProceed?"is-ready":"is-warning"}"></span>
                <span class="af-footer-summary-text">
                  ${M.canProceed?"Tất cả dữ liệu đã được đối chiếu • Sẵn sàng gửi đơn":"Cần xác nhận số tiền COD trước khi tiếp tục"}
                </span>
              </div>
              <div class="af-footer-btns">
                <button type="button" class="af-modal-btn-cancel" id="modal-cancel-btn">
                  Quay lại sửa <kbd class="af-kbd">Esc</kbd>
                </button>
                <button type="button" class="af-modal-btn-confirm" id="modal-confirm-btn" ${M.canProceed?"":"disabled"} title="${M.canProceed?"Xác nhận tạo đơn và gửi lên bưu điện (Enter)":"Cần xử lý tiền COD trước khi tạo đơn"}">
                  ${c.zap} Xác Nhận Gửi Lên Bưu Điện <kbd class="af-kbd primary">Enter</kbd>
                </button>
              </div>
            </div>
          </div>
        `,qe()}function qe(){const v=Q.querySelector("#modal-close-icon-btn"),N=Q.querySelector("#modal-cancel-btn"),V=Q.querySelector("#modal-confirm-btn"),Z=Q.querySelector("#modal-quick-edit-btn"),G=Q.querySelector("#modal-quick-apply-panel-btn"),ee=Q.querySelector("#modal-quick-confirm-zero-btn"),ie=Q.querySelector("#modal-inline-cod-save-btn"),R=Q.querySelector("#modal-inline-cod-cancel-btn"),J=Q.querySelector("#modal-inline-cod-input"),w=I=>{document.removeEventListener("keydown",te,!0),Q.remove(),I?(typeof L=="function"&&L(d),a({confirmed:!0,orderData:d,carrierData:d})):(typeof B=="function"&&B(),a({confirmed:!1,orderData:d,carrierData:d}))};if(v&&(v.onclick=()=>w(!1)),N&&(N.onclick=()=>w(!1)),V&&(V.onclick=()=>{if(!M.canProceed){typeof showVnpostToast=="function"&&showVnpostToast("⚠️ Vui lòng kiểm tra hoặc xác nhận tiền COD trước khi lên đơn!","warning");return}V.disabled=!0,V.classList.add("is-submitting"),V.innerHTML=`
              <span class="af-btn-spinner" style="display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:af-spin 0.8s linear infinite;margin-right:6px;vertical-align:middle;"></span>
              Đang gửi lên bưu điện...
            `,N&&(N.disabled=!0),v&&(v.disabled=!0),setTimeout(()=>w(!0),150)}),Z&&(Z.onclick=()=>{n=!0,he();const I=Q.querySelector("#modal-inline-cod-input");I&&(I.focus(),I.select())}),R&&(R.onclick=()=>{n=!1,he()}),ie&&J){const I=()=>{const K=parseInt(J.value.replace(/\D/g,""),10)||0;d.codAmount=K,K===0?y=!0:y=!1,n=!1,typeof f=="function"&&f(K),he()};ie.onclick=I,J.onkeydown=K=>{K.key==="Enter"?(K.preventDefault(),I()):K.key==="Escape"&&(K.preventDefault(),n=!1,he())}}G&&M.suggestedCod!==null&&(G.onclick=()=>{d.codAmount=M.suggestedCod,y=M.suggestedCod===0,typeof f=="function"&&f(M.suggestedCod),he(),typeof showVnpostToast=="function"&&showVnpostToast(`✓ Đã đồng bộ COD ${M.suggestedCod.toLocaleString("vi-VN")} đ từ Panel sang Form!`,"success")}),ee&&(ee.onclick=()=>{d.codAmount=0,d.codExplicitZero=!0,y=!0,typeof f=="function"&&f(0),he(),typeof showVnpostToast=="function"&&showVnpostToast("✓ Đã xác nhận đơn 0đ (Khách chuyển khoản/Quà tặng)!","info")});const x=Q.querySelector("#modal-sync-fee-btn");x&&(x.onclick=async()=>{const I=!!l.collectFee;d.collectFee=I,typeof k=="function"&&await k(I),he(),typeof showVnpostToast=="function"&&showVnpostToast(`✓ Đã đồng bộ người trả cước thành "${I?"Người nhận trả cước":"Shop trả cước"}" trên biểu mẫu!`,"success")})}function te(v){if(v.key==="Escape")v.preventDefault(),v.stopPropagation(),document.removeEventListener("keydown",te,!0),Q.remove(),typeof B=="function"&&B(),a({confirmed:!1,orderData:d});else if(v.key==="Enter"&&!v.shiftKey&&!v.ctrlKey&&!v.metaKey){const N=H.activeElement||document.activeElement;if(N&&N.id==="modal-inline-cod-input")return;M.canProceed?(v.preventDefault(),v.stopPropagation(),document.removeEventListener("keydown",te,!0),Q.remove(),typeof L=="function"&&L(d),a({confirmed:!0,orderData:d})):typeof showVnpostToast=="function"&&showVnpostToast("⚠️ Vui lòng kiểm tra tiền COD hoặc xác nhận đơn 0đ trước khi lên đơn!","warning")}}document.addEventListener("keydown",te,!0),Q.addEventListener("click",v=>{v.target===Q&&(document.removeEventListener("keydown",te,!0),Q.remove(),typeof B=="function"&&B(),a({confirmed:!1,orderData:d}))}),he(),H&&typeof H.appendChild=="function"&&H!==document?H.appendChild(Q):typeof document<"u"&&document.body&&document.body.appendChild(Q)})}function Ye(i){requestAnimationFrame(()=>{var A,y;const a=b("rev-name");a&&(a.textContent=i.name?i.name.trim():"không tìm thấy");const r=b("rev-phone");r&&(r.textContent=i.phone?i.phone.trim():"không tìm thấy",r.style.color="",r.style.fontWeight="",r.title="");const p=b("rev-phone-warn");if(p&&p.remove(),i.phone){const n=i.phone.replace(/\D/g,"");if(typeof OrderStorage<"u"){const g=(OrderStorage.getCacheValue("blacklistPhones")||[]).find(c=>c.phone===n);if(g&&r){r.style.color="#dc2626",r.style.fontWeight="700",r.title="SĐT nằm trong danh sách đen! Lý do: "+g.reason;const c=document.createElement("span");c.id="rev-phone-warn",c.innerHTML=" "+F.warn,c.style.color="#dc2626",c.style.cursor="help",c.style.display="inline-flex",c.style.alignItems="center",c.title="Lịch sử bom hàng: "+g.reason,r.parentElement.appendChild(c),showVnpostToast("⚠️ CẢNH BÁO: Khách hàng này có lịch sử BOM HÀNG! Lý do: "+g.reason,"error")}}}const E=b("rev-code"),h=(typeof getCurrentPlatform=="function"?((A=getCurrentPlatform())==null?void 0:A.id)||getCurrentPlatform():"vnpost")==="vnpost";if(E){let n=i.orderCode?i.orderCode.trim():h?"LuaThuySinh":"Lũa Thuỷ Sinh";h&&n&&(n=zt(n)),E.textContent=n}let S=i.address?i.address.trim():"không tìm thấy";typeof AddressSanitizer<"u"&&typeof AddressSanitizer.deduplicate=="function"&&S!=="không tìm thấy"&&(S=AddressSanitizer.deduplicate(S));const L=b("rev-address");L&&(L.textContent=S);const B=b("rev-raw-address");B&&(B.textContent=S||"---");const f=b("address-reference-disclosure")||typeof root<"u"&&((y=root==null?void 0:root.querySelector)==null?void 0:y.call(root,".address-reference-disclosure"));if(f){const n=i.addressLevel===2;if(f.style.display=n?"none":"",!n){f.open=!0;const P=f.querySelector(".address-reference-title");P&&(P.textContent="🎯 Gợi ý địa chỉ 2 cấp mới");const g=f.querySelector(".address-reference-status");g&&(g.textContent="Bấm để áp dụng",g.className="address-reference-status is-ready")}}if(i.twoLevelAddress){const n=b("rev-suggest-2level");n&&(n.textContent=i.twoLevelAddress)}if(i.cleanAddress){const n=b("rev-suggest-clean");n&&(n.textContent=i.cleanAddress)}if(i.addressLevel){const n=b("address-status-badge");n&&(n.textContent=i.addressLevel===2?"🎯 Địa chỉ 2 Cấp":"✓ Đã tối ưu",n.title=i.addressLevel===2?"Địa chỉ được nhận diện theo chuẩn 2 cấp (không chèn quận).":"Địa chỉ chuẩn hóa 3 cấp đầy đủ.");const P=b("btn-switch-clean"),g=b("btn-switch-2level");P&&g&&(P.classList.toggle("active",i.addressLevel!==2),g.classList.toggle("active",i.addressLevel===2))}const k=b("rev-cod"),T=b("rev-cod-status"),H=i&&i.rawText||(b("order-raw-input")?b("order-raw-input").value:"");let $=null;typeof OrderValidator<"u"&&typeof OrderValidator.auditCOD=="function"&&($=OrderValidator.auditCOD(i,H)),k&&(k.textContent=i.codAmount?Number(i.codAmount).toLocaleString("vi-VN")+" đ":"0 đ",$&&($.status==="CRITICAL_MISSING_COD"?k.style.color="#ef4444":$.status==="NO_COD_WARNING"||$.status==="MISMATCH"?k.style.color="#f59e0b":$.status==="EXPLICIT_ZERO"?k.style.color="#0284c7":k.style.color="#10b981")),T&&($?(T.textContent=$.badge,T.title=$.message,T.className="cod-status-badge "+($.level==="danger"?"cod-badge-danger":$.level==="warning"?"cod-badge-warning":$.level==="info"?"cod-badge-info":"cod-badge-success")):T.textContent=i.codAmount&&i.codAmount>0?"✓ COD hợp lệ":"⚠️ Chưa có COD");const q=b("rev-fee");if(q){const n=!!i.collectFee;q.textContent=n?"CÓ":"KHÔNG",q.classList.toggle("fee-status--yes",n),q.classList.toggle("fee-status--no",!n)}const l=b("review-panel");if(l&&(l.style.display="flex"),i&&i.confidence){const n=i.confidence,P=n.level==="verifying"?"verifying":n.level==="optimized"||n.level==="high"?"verified":n.level==="offline"?"offline":"review_needed";Gt(P,{score:n.score,optimized:n.level==="optimized",corrections:n.reasons})}lt(i),typeof globalThis.lookupPanelCustomerHistory=="function"&&globalThis.lookupPanelCustomerHistory(i.phone||i.name||"");const d=String(i.phone||"").replace(/\D/g,""),_=String(i.name||"").trim().toLowerCase();typeof OrderStorage<"u"&&typeof OrderStorage.getSubmittedOrders=="function"&&(d.length>=9||_.length>=2)?OrderStorage.getSubmittedOrders().then(n=>{const P=(n||[]).filter(g=>{const c=String(g.phone||"").replace(/\D/g,""),oe=String(g.name||g.customer_name||"").trim().toLowerCase();return d.length>=9?c===d:_.length>=2&&oe===_});typeof setCustomerOrderCountBadge=="function"&&setCustomerOrderCountBadge(P.length)}).catch(()=>{}):typeof setCustomerOrderCountBadge=="function"&&setCustomerOrderCountBadge(0),Rt(i)})}async function Rt(i){const a=b("panel-duplicate-alert");if(!a||(a.style.display="none",!i||!i.orderCode&&!i.phone))return null;try{if(typeof OrderStorage>"u")return null;let r=[];if(typeof OrderStorage._getSubmittedOrdersFromLocal=="function"&&(r=await OrderStorage._getSubmittedOrdersFromLocal().catch(()=>[])),(!Array.isArray(r)||r.length===0)&&typeof OrderStorage.getSubmittedOrders=="function"&&(r=await Promise.race([OrderStorage.getSubmittedOrders().catch(()=>[]),new Promise(k=>setTimeout(()=>k([]),1500))])),!Array.isArray(r)||r.length===0)return null;const p=new Date().toISOString().slice(0,10),E=new Date().toLocaleDateString("vi-VN"),h=String(i.orderCode||"").trim().toLowerCase(),S=h.replace(/[\s\.\-_]/g,""),L=String(i.phone||"").replace(/\D/g,""),B=String(i.name||"").trim().toLowerCase();let f=null;for(const k of r){const T=String(k.trackingCode||k.tracking_code||"").trim();if(T&&(T===globalThis.__AF_JUST_SUBMITTED_TRACKING__||T===(i==null?void 0:i.trackingCode))||k.id&&(k.id===globalThis.__AF_JUST_SUBMITTED_ID__||k.id===(i==null?void 0:i.id)||k.id===(i==null?void 0:i.savedOrderId)))continue;const H=k.submittedAt||k.createdAt||k.updatedAt||"";let $=!1,q="Hôm nay",l="";if(H)try{const oe=new Date(H);if(!isNaN(oe.getTime())){const ne=oe.toISOString().slice(0,10),pe=oe.toLocaleDateString("vi-VN");(ne===p||pe===E)&&($=!0),q=$?"hôm nay":`ngày ${oe.toLocaleDateString("vi-VN")}`,l=oe.toLocaleTimeString("vi-VN",{hour:"2-digit",minute:"2-digit"})}}catch{}else $=!0,q="hôm nay",l="";const d=String(k.orderCode||k.order_code||"").trim().toLowerCase(),_=d.replace(/[\s\.\-_]/g,""),A=String(k.phone||"").replace(/\D/g,""),y=String(k.name||k.customer_name||"").trim().toLowerCase();if(!!(h&&h!=="—"&&h!=="-"&&d&&d!=="—"&&d!=="-")&&h!==d&&S!==_)continue;const P=!!(h&&h!=="—"&&h!=="-"&&d&&h===d||S&&S!=="—"&&S!=="-"&&_&&S===_),g=!!(L&&L.length>=9&&A&&L===A);if(P||(g||!!(L&&B&&L===A&&B===y))&&$){f={order:k,matchCode:P,matchPhone:g,isToday:$,trackingCode:k.trackingCode||k.tracking_code||"",carrierAccount:k.carrierAccount||k.carrier_account||"",orderCode:k.orderCode||k.order_code||"",customerName:k.name||k.customer_name||"",phone:k.phone||"",submittedDate:q,submittedTime:l?`${l}`:$?"Hôm nay":q};break}}if(f){const k=b("panel-duplicate-time"),T=b("panel-duplicate-message"),H=b("panel-duplicate-details"),$=b("panel-duplicate-title");$&&($.innerHTML=`
            <svg class="duplicate-alert-svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            <span>${f.isToday?"ĐƠN ĐÃ LÊN TRONG NGÀY":"ĐƠN ĐÃ TỪNG ĐƯỢC LÊN"}</span>
          `),k&&(k.textContent=f.isToday?`Lên đơn lúc ${f.submittedTime}`:`Đã lên ${f.submittedDate}${f.submittedTime?` lúc ${f.submittedTime}`:""}`);const q=de(f.orderCode),l=de(f.phone),d=de(f.customerName||"Khách hàng"),_=de(f.trackingCode),A=de(f.carrierAccount);let y="";return f.matchCode&&f.matchPhone?y=`Trùng mã đơn hàng <strong>${q}</strong> và SĐT <strong>${l}</strong>`:f.matchCode?y=`Trùng mã đơn hàng <strong>${q}</strong>`:y=`Trùng người nhận/SĐT <strong>${l}</strong> (${d})`,T&&(T.innerHTML=`⚠️ Đơn này đã được lên đơn thành công ${f.submittedDate}! (${y})`),H&&(H.innerHTML=`
            ${f.orderCode?`<span class="duplicate-detail-tag">Mã đơn: <strong>${q}</strong></span>`:""}
            ${f.customerName?`<span class="duplicate-detail-tag">Khách: <strong>${d}</strong></span>`:""}
            ${f.trackingCode?`<span class="duplicate-detail-tag">Mã VĐ: <code class="duplicate-detail-code">${_}</code></span>`:""}
            ${f.carrierAccount?`<span class="duplicate-detail-tag">Người gửi: <strong>${A}</strong></span>`:""}
          `),a.style.display="flex",showVnpostToast(`⚠️ CẢNH BÁO: Đơn (${f.orderCode||f.phone}) đã được lên ${f.isToday?"hôm nay lúc "+f.submittedTime:f.submittedDate+(f.submittedTime?" lúc "+f.submittedTime:"")}${f.trackingCode?` (Mã VĐ: ${f.trackingCode})`:""}!`,"warning",6e3),f}else return a.style.display="none",null}catch(r){return console.warn("[checkAndDisplayDuplicateAlert] Error:",r),a.style.display="none",null}}globalThis.getVnpostPanelRoot=qt,globalThis.getVnpostEl=b,globalThis.createInputPanel=jt,globalThis.showPanelSkeleton=ln,globalThis.displayParsedData=Ye,globalThis.checkAndDisplayDuplicateAlert=Rt;function cn(i,a){try{if(typeof document>"u")return;mt(!1);const r=ft(i);let p=document.getElementById("vnpost-autofill-shadow-host");const E=p?b("vnpost-autofill-panel"):null;if(E&&E.dataset&&E.dataset.panelType==="login")return;p||(p=document.createElement("div"),p.id="vnpost-autofill-shadow-host",document.body.appendChild(p));const h=p.shadowRoot||p.attachShadow({mode:"open"}),S=h.querySelector("#vnpost-autofill-panel");S&&S.remove();const L=h.querySelector("#vnpost-dock-toggle-tab");if(L&&L.remove(),!h.querySelector("#vnpost-shadow-style")){const w=document.createElement("style");w.id="vnpost-shadow-style",w.textContent=typeof PANEL_CSS<"u"?PANEL_CSS:"",h.appendChild(w)}const B=document.createElement("div");B.id="vnpost-autofill-panel",B.dataset.panelType="login",B.classList.add("panel-floating"),Lt(B);let f=!1;try{f=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(f&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.get(["antigravity_ui_theme"],w=>{if(!chrome.runtime.lastError){if(w&&w.antigravity_ui_theme==="dark"){B.classList.remove("light-mode");try{localStorage.setItem("antigravity_ui_theme","dark")}catch{}}else if(w&&w.antigravity_ui_theme==="light"){B.classList.add("light-mode");try{localStorage.setItem("antigravity_ui_theme","light")}catch{}}}})}catch{}const k=r.themeColor||(r.id==="vnpost"?"#0056b3":"#4f46e5");B.style.setProperty("--theme-color",k);let T="v1";try{let w=!1;try{w=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.getManifest}catch{}w&&(T="v"+(chrome.runtime.getManifest().version||"1"))}catch{}B.innerHTML=`
        <div class="minimized-icon">${F.user}</div>
        <div id="vnpost-panel-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span id="vnpost-panel-header-text"></span>
            <span class="badge-version">${T} (Xác thực)</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button id="vnpost-btn-theme" title="Chuyển chế độ Sáng/Tối">${F.theme}</button>
            <button id="vnpost-btn-minimize">${F.minimize}</button>
          </div>
        </div>

        <div id="vnpost-panel-body">
          <div class="panel-login-box">
            <div class="panel-login-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color: var(--theme-color, #16a34a);"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              Đăng Nhập Máy Trạm
            </div>
            
            <!-- TABS CHỌN ĐĂNG NHẬP -->
            <div class="panel-login-tabs">
              <button type="button" id="panel-tab-btn-pin" class="panel-login-tab active">🔑 Nhân Viên (PIN)</button>
              <button type="button" id="panel-tab-btn-owner" class="panel-login-tab">👑 Chủ Shop / Admin</button>
            </div>

            <div id="panel-login-subtitle" class="panel-login-subtitle">
              Xác thực nhanh bằng mã PIN 6 số cho nhân viên
            </div>

            <div id="panel-login-error" class="panel-login-error"></div>

            <!-- CONTAINER 1: NHÂN VIÊN PIN -->
            <div id="panel-pin-container">
              <!-- View 1.1: Máy Tin Cậy (Chỉ gõ 6 số PIN) -->
              <form id="panel-trusted-pin-form" style="display: none; flex-direction: column; gap: 10px;">
                <div style="background: rgba(0,0,0,0.04); border: 1px solid var(--input-border, #cbd5e1); border-radius: 8px; padding: 8px 10px; display: flex; align-items: center; justify-content: space-between;">
                  <div>
                    <div id="panel-trusted-staff-name" style="font-weight: 700; font-size: 12px; color: var(--text-primary, #0f172a);">Nhân viên</div>
                    <div id="panel-trusted-shop-name" style="font-size: 10.5px; color: var(--text-muted, #64748b);">Shop: LTS</div>
                  </div>
                  <button type="button" id="panel-btn-switch-account" style="background: none; border: none; color: #16a34a; font-size: 11px; font-weight: 700; cursor: pointer;">Đổi</button>
                </div>

                <div class="panel-login-group">
                  <label class="panel-login-label" style="text-align: center;">Nhập mã PIN 6 số vào ca</label>
                  <input type="password" id="panel-input-trusted-pin" class="panel-login-input" maxlength="6" inputmode="numeric" pattern="[0-9]*" placeholder="• • • • • •" required autocomplete="off" style="font-size: 18px; text-align: center; letter-spacing: 8px; font-weight: 800;" />
                </div>

                <button type="submit" id="panel-btn-submit-trusted-pin" class="panel-login-btn">
                  Đăng Nhập Vào Ca
                </button>
              </form>

              <!-- View 1.2: Máy Mới (Nhập Shop Code + Username + PIN tùy chọn) -->
              <form id="panel-new-pin-form" style="display: flex; flex-direction: column; gap: 8px;">
                <div class="panel-login-group">
                  <label class="panel-login-label" for="panel-input-shopcode">Mã Cửa Hàng (Shop Code / Key)</label>
                  <input type="text" id="panel-input-shopcode" class="panel-login-input" placeholder="VD: SHOPLA, KEY-SHOP-..." required autocomplete="off" style="font-weight: 700; text-transform: uppercase;" />
                </div>

                <div class="panel-login-group">
                  <label class="panel-login-label" for="panel-input-loginname">Tên của bạn / Tên nhân viên</label>
                  <input type="text" id="panel-input-loginname" class="panel-login-input" placeholder="VD: Tài, Kho 1, Hằng Sales..." required autocomplete="username" />
                </div>

                <div class="panel-login-group">
                  <label class="panel-login-label" for="panel-input-pin">Mã PIN 6 Số (Tùy chọn)</label>
                  <input type="password" id="panel-input-pin" class="panel-login-input" maxlength="6" inputmode="numeric" pattern="[0-9]*" placeholder="6 chữ số PIN (nếu có)" autocomplete="off" style="letter-spacing: 4px; font-weight: 700;" />
                </div>

                <div class="panel-login-group">
                  <label class="panel-login-label" for="panel-input-devicename">Tên Máy Trạm Này</label>
                  <input type="text" id="panel-input-devicename" class="panel-login-input" placeholder="VD: Chrome Profile 1, Máy bàn..." />
                </div>

                <button type="submit" id="panel-btn-submit-new-pin" class="panel-login-btn" style="margin-top: 4px;">
                  🚀 Vào Ca Lên Đơn (1-Click)
                </button>
              </form>

              <!-- View 1.3: Chờ Chủ Shop Duyệt Máy -->
              <div id="panel-pending-approval-box" style="display: none; text-align: center; padding: 12px 6px;">
                <div style="font-size: 24px; margin-bottom: 6px;">⏳</div>
                <div style="font-weight: 700; font-size: 13px; color: #b45309; margin-bottom: 4px;">Thiết Bị Đang Chờ Phê Duyệt</div>
                <div style="font-size: 11px; color: var(--text-muted, #64748b); line-height: 1.4; margin-bottom: 12px;">
                  Vui lòng liên hệ Chủ Shop duyệt máy trong mục <strong>Quản Lý Thiết Bị</strong>.
                </div>
                <button type="button" id="panel-btn-check-pending" class="panel-login-btn" style="background: #16a34a; margin-bottom: 6px;">
                  🔄 Kiểm tra lại trạng thái duyệt
                </button>
                <button type="button" id="panel-btn-pending-switch" style="background: none; border: 1px solid var(--input-border, #cbd5e1); color: var(--text-muted, #64748b); border-radius: 6px; padding: 6px; width: 100%; font-size: 11px; font-weight: 600; cursor: pointer;">
                  Đăng nhập Shop khác
                </button>
              </div>
            </div>

            <!-- CONTAINER 2: CHỦ SHOP / ADMIN -->
            <form id="panel-owner-form" style="display: none; flex-direction: column; gap: 10px;">
              <div class="panel-login-group">
                <label class="panel-login-label" for="panel-input-owner-email">Email hoặc Tên đăng nhập</label>
                <input type="text" id="panel-input-owner-email" class="panel-login-input" placeholder="admin@shop.com" autocomplete="username" />
              </div>

              <div class="panel-login-group">
                <label class="panel-login-label" for="panel-input-owner-password">Mật khẩu</label>
                <input type="password" id="panel-input-owner-password" class="panel-login-input" placeholder="••••••••" autocomplete="current-password" />
              </div>

              <button type="submit" id="panel-btn-submit-owner" class="panel-login-btn" style="margin-top: 4px;">
                🔑 Đăng Nhập Quản Trị
              </button>
            </form>

            <div class="panel-login-footer" style="display:flex;flex-direction:column;gap:4px;margin-top:6px;">
              <a id="panel-link-register" class="panel-login-link">⚙️ Mở Options (Cài đặt / Quản lý)</a>
              <a id="panel-link-admin-login" class="panel-login-link" style="font-size:11px;">🌐 Mở Trang Quản Trị</a>
            </div>
          </div>
        </div>
      `,h.appendChild(B);const H=h.getElementById("vnpost-panel-header-text");H&&(H.textContent=r.title||""),At(B,h.getElementById("vnpost-panel-header"));const $=h.getElementById("vnpost-btn-theme");$&&$.addEventListener("click",w=>{w.stopPropagation();const x=B.classList.toggle("light-mode");It(x),showVnpostToast(x?"☀️ Đã chuyển sang giao diện Sáng":"🌙 Đã chuyển sang giao diện Tối","success")}),h.getElementById("vnpost-btn-minimize").addEventListener("click",()=>{B.classList.toggle("minimized")});const q=h.getElementById("panel-tab-btn-pin"),l=h.getElementById("panel-tab-btn-owner"),d=h.getElementById("panel-pin-container"),_=h.getElementById("panel-owner-form"),A=h.getElementById("panel-login-subtitle"),y=h.getElementById("panel-login-error"),n=h.getElementById("panel-trusted-pin-form"),P=h.getElementById("panel-new-pin-form"),g=h.getElementById("panel-pending-approval-box"),c=h.getElementById("panel-trusted-staff-name"),oe=h.getElementById("panel-trusted-shop-name"),ne=h.getElementById("panel-input-trusted-pin"),pe=h.getElementById("panel-btn-switch-account"),M=h.getElementById("panel-input-shopcode"),Q=h.getElementById("panel-input-loginname"),he=h.getElementById("panel-input-pin"),qe=h.getElementById("panel-input-devicename"),te=h.getElementById("panel-btn-check-pending"),v=h.getElementById("panel-btn-pending-switch"),N=h.getElementById("panel-input-owner-email"),V=h.getElementById("panel-input-owner-password"),Z=h.getElementById("panel-link-register"),G=h.getElementById("panel-link-admin-login");let ee="",ie="";const R=()=>{let w=!1;try{w=typeof chrome<"u"&&!!chrome.runtime&&!!chrome.runtime.id&&!!chrome.storage&&!!chrome.storage.local}catch{}if(w)try{chrome.storage.local.get(["last_shop_code","last_login_name","staff_name","shop_name","fbDeviceName","device_pending_approval"],x=>{try{if(chrome.runtime&&chrome.runtime.lastError)return;if(ee=(x==null?void 0:x.last_shop_code)||"",ie=(x==null?void 0:x.last_login_name)||"",x!=null&&x.device_pending_approval&&ee){g&&(g.style.display="block"),n&&(n.style.display="none"),P&&(P.style.display="none");return}ee&&ie?(c&&(c.textContent=x.staff_name||ie),oe&&(oe.textContent="Shop: "+(x.shop_name||ee)),n&&(n.style.display="flex"),P&&(P.style.display="none"),g&&(g.style.display="none"),ne&&ne.focus()):(n&&(n.style.display="none"),P&&(P.style.display="flex"),g&&(g.style.display="none"))}catch{}});return}catch{}try{ee=localStorage.getItem("last_shop_code")||"",ie=localStorage.getItem("last_login_name")||"",ee&&ie?(c&&(c.textContent=localStorage.getItem("staff_name")||ie),oe&&(oe.textContent="Shop: "+(localStorage.getItem("shop_name")||ee)),n&&(n.style.display="flex"),P&&(P.style.display="none"),g&&(g.style.display="none"),ne&&ne.focus()):(n&&(n.style.display="none"),P&&(P.style.display="flex"),g&&(g.style.display="none"))}catch{}};R(),q&&l&&(q.addEventListener("click",()=>{q.classList.add("active"),l.classList.remove("active"),d&&(d.style.display="block"),_&&(_.style.display="none"),A&&(A.textContent="Xác thực nhanh bằng mã PIN 6 số cho nhân viên."),y&&(y.style.display="none"),R()}),l.addEventListener("click",()=>{l.classList.add("active"),q.classList.remove("active"),d&&(d.style.display="none"),_&&(_.style.display="flex"),A&&(A.textContent="Đăng nhập tài khoản Chủ shop / Quản lý với Email và Mật khẩu."),y&&(y.style.display="none")}));const J=w=>{w&&w.preventDefault(),n&&(n.style.display="none"),g&&(g.style.display="none"),P&&(P.style.display="flex"),y&&(y.style.display="none"),M&&M.focus()};pe&&pe.addEventListener("click",J),v&&v.addEventListener("click",J),n&&(n.addEventListener("submit",async w=>{w.preventDefault();const x=((ne==null?void 0:ne.value)||"").trim();if(!x||x.length!==6){y&&(y.textContent="⚠️ Vui lòng nhập đúng mã PIN gồm 6 chữ số!",y.style.display="block");return}y&&(y.style.display="none");const I=h.getElementById("panel-btn-submit-trusted-pin");I&&(I.disabled=!0,I.innerHTML="⏳ Đang vào ca...");try{if(typeof AuthService<"u"&&typeof AuthService.loginWithPin=="function")await AuthService.loginWithPin({shopCode:ee,loginName:ie,pin:x}),showVnpostToast("🎉 Đăng nhập ca làm việc thành công!","success"),setTimeout(()=>{const K=typeof globalThis<"u"&&globalThis.checkUrlAndInject||typeof window<"u"&&window.checkUrlAndInject;typeof K=="function"&&K()},80);else throw new Error("Hệ thống xác thực PIN chưa sẵn sàng.")}catch(K){y&&(y.textContent=`❌ ${K.message||"Mã PIN không chính xác!"}`,y.style.display="block")}finally{I&&(I.disabled=!1,I.innerHTML="Đăng Nhập Vào Ca")}}),ne&&ne.addEventListener("input",w=>{ne.value=ne.value.replace(/[^0-9]/g,""),ne.value.length===6&&n.dispatchEvent(new Event("submit"))})),P&&P.addEventListener("submit",async w=>{w.preventDefault();const x=((M==null?void 0:M.value)||"").trim().toUpperCase(),I=((Q==null?void 0:Q.value)||"").trim().toLowerCase(),K=((he==null?void 0:he.value)||"").trim(),ke=((qe==null?void 0:qe.value)||"").trim();if(!x||!I){y&&(y.textContent="⚠️ Vui lòng nhập đầy đủ Mã Shop và Tên của bạn!",y.style.display="block");return}if(K&&K.length!==6){y&&(y.textContent="⚠️ Mã PIN phải bao gồm đúng 6 chữ số!",y.style.display="block");return}y&&(y.style.display="none");const Be=h.getElementById("panel-btn-submit-new-pin");Be&&(Be.disabled=!0,Be.innerHTML="⏳ Đang vào ca...");try{if(typeof AuthService<"u"&&typeof AuthService.loginWithPin=="function")await AuthService.loginWithPin({shopCode:x,loginName:I,pin:K||null,deviceName:ke}),showVnpostToast("🎉 Vào ca làm việc thành công!","success"),setTimeout(()=>{const Se=typeof globalThis<"u"&&globalThis.checkUrlAndInject||typeof window<"u"&&window.checkUrlAndInject;typeof Se=="function"&&Se()},80);else throw new Error("Hệ thống xác thực chưa sẵn sàng.")}catch(Se){Se.code==="DEVICE_PENDING_APPROVAL"?(P&&(P.style.display="none"),g&&(g.style.display="block"),y&&(y.style.display="none")):y&&(y.textContent=`❌ ${Se.message||"Đăng nhập thất bại!"}`,y.style.display="block")}finally{Be&&(Be.disabled=!1,Be.innerHTML="🚀 Vào Ca Lên Đơn (1-Click)")}}),te&&te.addEventListener("click",async()=>{te.disabled=!0,te.innerHTML="⏳ Đang kiểm tra...";try{typeof AuthService<"u"&&typeof AuthService.loginWithPin=="function"&&await AuthService.loginWithPin({shopCode:ee||(M==null?void 0:M.value),loginName:ie||(Q==null?void 0:Q.value),pin:"000000"})}catch(w){w.code==="DEVICE_PENDING_APPROVAL"?y&&(y.textContent="Máy trạm vẫn đang chờ Chủ Shop duyệt trong mục Quản Lý Thiết Bị.",y.style.display="block"):w.message&&w.message.includes("PIN")?(showVnpostToast("✅ Thiết bị đã được duyệt! Vui lòng nhập mã PIN 6 số.","success"),g&&(g.style.display="none"),R()):y&&(y.textContent=`❌ ${w.message}`,y.style.display="block")}finally{te.disabled=!1,te.innerHTML="🔄 Kiểm tra lại trạng thái duyệt"}}),_&&_.addEventListener("submit",async w=>{w.preventDefault();const x=((N==null?void 0:N.value)||"").trim(),I=((V==null?void 0:V.value)||"").trim();if(!x||!I){y&&(y.textContent="⚠️ Vui lòng nhập đầy đủ Email và Mật khẩu!",y.style.display="block");return}y&&(y.style.display="none");const K=h.getElementById("panel-btn-submit-owner");K&&(K.disabled=!0,K.innerHTML="⏳ Đang xác thực...");try{if(typeof AuthService<"u"&&typeof AuthService.login=="function")await AuthService.login(x,I),showVnpostToast("🎉 Đăng nhập Chủ Shop thành công!","success"),setTimeout(()=>{const ke=typeof globalThis<"u"&&globalThis.checkUrlAndInject||typeof window<"u"&&window.checkUrlAndInject;typeof ke=="function"&&ke()},80);else throw new Error("Hệ thống xác thực chưa sẵn sàng.")}catch(ke){y&&(y.textContent=`❌ ${ke.message||"Đăng nhập thất bại!"}`,y.style.display="block")}finally{K&&(K.disabled=!1,K.innerHTML="🔑 Đăng Nhập Quản Trị")}}),Z&&a&&Z.addEventListener("click",w=>{w.preventDefault(),a()}),G&&G.addEventListener("click",w=>{w.preventDefault();let x=!1;try{x=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.sendMessage}catch{}x?chrome.runtime.sendMessage({action:"openAdmin"}):window.open("https://xlgovgynbsahuykyjzcx.supabase.co/","_blank")})}catch(r){if(String((r==null?void 0:r.message)||r).includes("Extension context invalidated")){console.info("[Panel] Extension vừa được cập nhật lại, vui lòng F5 trang web.");try{let p=document.getElementById("vnpost-autofill-shadow-host");p||(p=document.createElement("div"),p.id="vnpost-autofill-shadow-host",document.body.appendChild(p));const E=p.shadowRoot||p.attachShadow({mode:"open"});E.innerHTML=`
            <div style="position:fixed;bottom:20px;right:20px;z-index:2147483647;background:#0f172a;color:#fff;padding:12px 18px;border-radius:10px;box-shadow:0 10px 25px rgba(0,0,0,0.3);font-family:sans-serif;font-size:13px;display:flex;align-items:center;gap:12px;border:1px solid #334155;">
              <span>🔄 Extension Auto Fill Order vừa được tải lại. Vui lòng bấm để tải lại trang:</span>
              <button onclick="window.location.reload()" style="background:#2563eb;color:#fff;border:none;border-radius:6px;padding:6px 12px;font-weight:600;cursor:pointer;">Tải lại ngay (F5)</button>
            </div>
          `}catch{}}else console.warn("Lỗi tạo panel đăng nhập:",r)}}function pn(i,a,r){try{if(typeof document>"u")return;mt(!1);const p=ft(i);let E=document.getElementById("vnpost-autofill-shadow-host");const h=E?b("vnpost-autofill-panel"):null;if(h&&h.dataset&&h.dataset.panelType==="device-limit")return;E||(E=document.createElement("div"),E.id="vnpost-autofill-shadow-host",document.body.appendChild(E));const S=E.shadowRoot||E.attachShadow({mode:"open"}),L=S.querySelector("#vnpost-autofill-panel");L&&L.remove();const B=S.querySelector("#vnpost-dock-toggle-tab");if(B&&B.remove(),!S.querySelector("#vnpost-shadow-style")){const _=document.createElement("style");_.id="vnpost-shadow-style",_.textContent=typeof PANEL_CSS<"u"?PANEL_CSS:"",S.appendChild(_)}const f=document.createElement("div");f.id="vnpost-autofill-panel",f.dataset.panelType="device-limit",f.classList.add("panel-floating"),Lt(f);let k=!1;try{k=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.id}catch{}if(k&&chrome.storage&&chrome.storage.local)try{chrome.storage.local.get(["antigravity_ui_theme"],_=>{if(!chrome.runtime.lastError){if(_&&_.antigravity_ui_theme==="dark"){f.classList.remove("light-mode");try{localStorage.setItem("antigravity_ui_theme","dark")}catch{}}else if(_&&_.antigravity_ui_theme==="light"){f.classList.add("light-mode");try{localStorage.setItem("antigravity_ui_theme","light")}catch{}}}})}catch{}const T=p.themeColor||(p.id==="vnpost"?"#0056b3":"#4f46e5");f.style.setProperty("--theme-color",T);let H="v1";try{let _=!1;try{_=typeof chrome<"u"&&chrome.runtime&&!!chrome.runtime.getManifest}catch{}_&&(H="v"+(chrome.runtime.getManifest().version||"1"))}catch{}f.innerHTML=`
        <div class="minimized-icon">${F.user}</div>
        <div id="vnpost-panel-header">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span id="vnpost-panel-header-text"></span>
            <span class="badge-version">${H} (Hạn ngạch)</span>
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            <button id="vnpost-btn-theme" title="Chuyển chế độ Sáng/Tối">${F.theme}</button>
            <button id="vnpost-btn-minimize">${F.minimize}</button>
          </div>
        </div>

        <div id="vnpost-panel-body">
          <div class="panel-login-box">
            <div class="panel-login-title" style="color: #ef4444; display: flex; align-items: center; gap: 6px;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #ef4444;"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              Vượt Giới Hạn Thiết Bị
            </div>
            <div class="panel-login-subtitle" style="margin-bottom: 12px; font-size: 12px;">
              Cửa hàng của bạn đã đạt giới hạn tối đa <strong>${a}</strong> thiết bị hoạt động đồng thời.
            </div>

            <div class="panel-login-error" style="display: block; margin-bottom: 12px; font-size: 11px;">
              Vui lòng mở Options (Cài đặt) để xem danh sách máy đang kết nối hoặc liên hệ với Chủ Shop/Quản trị viên để nâng cấp hạn ngạch.
            </div>

            <button type="button" id="panel-btn-open-settings" class="panel-login-btn" style="background-color: var(--theme-color, #4f46e5); color: #fff; margin-top: 4px;">
              💻 Quản lý thiết bị (Options)
            </button>
            
            <button type="button" id="panel-btn-logout-limit" class="panel-login-btn" style="background-color: #ef4444; color: #fff; margin-top: 8px;">
              🚪 Đăng xuất tài khoản
            </button>
          </div>
        </div>
      `,S.appendChild(f);const $=S.getElementById("vnpost-panel-header-text");$&&($.textContent=p.title||""),At(f,S.getElementById("vnpost-panel-header"));const q=S.getElementById("vnpost-btn-theme");q&&q.addEventListener("click",_=>{_.stopPropagation();const A=f.classList.toggle("light-mode");It(A)}),S.getElementById("vnpost-btn-minimize").addEventListener("click",()=>{f.classList.toggle("minimized")});const l=S.getElementById("panel-btn-open-settings");l&&r&&l.addEventListener("click",_=>{_.preventDefault(),r()});const d=S.getElementById("panel-btn-logout-limit");d&&d.addEventListener("click",async _=>{_.preventDefault(),d.disabled=!0,d.textContent="⏳ Đang đăng xuất...";try{typeof AuthService<"u"&&typeof AuthService.logout=="function"&&(await AuthService.logout(),setTimeout(()=>{const A=typeof globalThis<"u"&&globalThis.checkUrlAndInject||typeof window<"u"&&window.checkUrlAndInject;typeof A=="function"&&A()},80))}catch(A){alert("Lỗi đăng xuất: "+A.message)}finally{d.disabled=!1,d.textContent="🚪 Đăng xuất tài khoản"}})}catch(p){console.warn("Lỗi tạo panel giới hạn thiết bị:",p)}}globalThis.createInputPanel=jt,globalThis.createLoginRequiredPanel=cn,globalThis.createDeviceLimitExceededPanel=pn,globalThis.showOrderApprovalModal=dn,globalThis.displayParsedData=Ye})();
})()