(function () {
  "use strict";
  const VERSION = "2026.12.25-10";
  let checking = false, availableVersion = "";
  document.querySelectorAll("[data-app-version]").forEach(node => { node.textContent = VERSION; });
  // The old CRM used a cache-first service worker. Remove only its own caches
  // and registrations, without forcing any tab or form to navigate.
  async function cleanupLegacyCache() {
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => String(k).includes("solncanet")).map(k => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.filter(r => {
          const worker=r.active||r.waiting||r.installing;
          return worker && new URL(worker.scriptURL).pathname==="/service-worker.js";
        }).map(r => r.unregister()));
      }
    } catch (_) {}
  }
  function status(text) {
    document.querySelectorAll("[data-update-status]").forEach(node=>{node.textContent=text;});
  }
  function showUpdate(version) {
    availableVersion=version;
    if(document.getElementById("appUpdateNotice"))return;
    const notice=document.createElement("section");notice.id="appUpdateNotice";notice.setAttribute("role","status");
    const text=document.createElement("span");text.textContent="Доступна новая версия приложения.";
    const button=document.createElement("button");button.type="button";button.textContent="Обновить приложение";
    button.addEventListener("click",async()=>{
      if(document.querySelector("dialog[open]") || (typeof window.solncanetCanReload==="function"&&!window.solncanetCanReload())){
        text.textContent="Сначала сохраните данные и закройте открытые окна, затем нажмите «Обновить приложение».";return;
      }
      button.disabled=true;
      await cleanupLegacyCache();
      // Recheck after asynchronous cleanup in case a user began editing.
      if(document.querySelector("dialog[open]") || (typeof window.solncanetCanReload==="function"&&!window.solncanetCanReload())){
        button.disabled=false;text.textContent="Сначала сохраните данные и закройте открытые окна.";return;
      }
      const url=new URL(location.href);url.searchParams.set("_version",availableVersion);location.replace(url.href);
    });
    notice.append(text,button);
    const topbar=document.getElementById("adminTopbar");
    if(topbar)topbar.insertAdjacentElement("afterend",notice);
    else { // public pages: no overlapping fixed buttons
      notice.style.cssText="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;padding:12px;background:#eff6ff;color:#1e3a5f;font-size:14px";
      document.body.prepend(notice);
    }
    status("Доступна версия "+version+".");
  }
  async function check(manual=false){
    if(checking)return;
    checking=true;if(manual)status("Проверка обновлений…");
    try {
      const r=await fetch("/app-version?_="+Date.now(),{cache:"no-store"});
      if(!r.ok)throw Error();
      const data=await r.json();
      if(typeof data.version!=="string"||!/^\d{4}\.\d{2}\.\d{2}-[a-z0-9-]+$/.test(data.version))throw Error();
      if(data.version!==VERSION)showUpdate(data.version);
      else if(manual)status("Установлена актуальная версия.");
    }catch(_){if(manual)status("Не удалось проверить обновления. Попробуйте позже.");}
    finally{checking=false;}
  }
  document.querySelectorAll("[data-check-update]").forEach(btn=>btn.addEventListener("click",()=>check(true)));
  window.addEventListener("focus",()=>check());
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)check();});
  window.addEventListener("online",()=>check());
  setInterval(()=>{if(!document.hidden)check();},60000);
  cleanupLegacyCache();check();
})();
