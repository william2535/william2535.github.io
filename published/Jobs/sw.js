const CACHE="jobs-v3-8fe794220aa507605d83"; const FILES=["./","./appearance-init.js","./assets/_virtual_jobs-plan-pdf-BLnv3OLP.js","./assets/_virtual_jobs-zone-editor-Bm9BGgmd.js","./assets/html2canvas.esm-DXEQVQnt.js","./assets/index-BkB3JRmN.css","./assets/index-COH1q3yK.js","./assets/index.es-Bss5gnLs.js","./assets/office-practice-BBEoR5b4.js","./assets/purify.es-DxdA0B9h.js","./assets/toolbox-CTJc21ng.js","./demo.zonesketch.json","./findr-logo.png","./findr-tools-NOTICE.txt","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./jobs-about-banner.png","./jobs-dashboard-banner.png","./jobs-intro.css","./jobs-intro.js","./jobs-logo.webp","./jobs-share-banner.png","./jobs-tasks-banner.png","./jobs-timesheets-banner.png","./jobs-touch-colour.png","./manifest.webmanifest","./pdf-runtime-NOTICE.txt","./sample-cover.jpg","./sample-showcase.webp","./zone-sketch-logo.png","./zonesketch-LICENSE.txt","./zonesketch-NOTICE.txt","./offline-manifest.json"];
(function workerRuntime({ cacheName, files, hashes, buildId }) {
  const scope = self.registration.scope;
  const stateURL = new URL("__jobs_cache_state__", scope).href;
  const absolute = (value) => new URL(value, scope).href;
  const ownCache = (name) => name.startsWith("jobs-v");
  const hashedAsset = (url) => url.pathname.startsWith(new URL("assets/", scope).pathname) && /-[\w-]{6,}\.[a-z0-9]+$/i.test(url.pathname);
  let statePromise;
  const readState = async (name) => {
    const cache = await caches.open(name);
    const response = await cache.match(stateURL);
    return response ? response.json().catch(() => ({})) : {};
  };
  const saveState = async (state) => {
    const cache = await caches.open(cacheName);
    await cache.put(stateURL, new Response(JSON.stringify(state), { headers: { "Content-Type": "application/json" } }));
    statePromise = Promise.resolve(state);
  };
  async function download(path, url) {
    const response = await fetch(new Request(url, { cache: "reload", credentials: "same-origin" }));
    if (!response.ok) throw Error("A required offline file could not be downloaded.");
    const digest2 = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
    const actual = Array.from(new Uint8Array(digest2), (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (actual !== hashes[path]) throw Error("The downloaded files do not match this app version.");
    return response;
  }
  async function prepare() {
    const responses = await Promise.all(files.map(async (path) => {
      const url = absolute(path);
      try {
        return [url, await download(path, url)];
      } catch (firstError) {
        const retry = new URL(url);
        retry.searchParams.set("jobs-build", buildId);
        try {
          return [url, await download(path, retry.href)];
        } catch {
          throw firstError;
        }
      }
    }));
    const cache = await caches.open(cacheName);
    for (const [url, response] of responses) await cache.put(url, response);
  }
  async function cacheStatus() {
    const cache = await caches.open(cacheName);
    const checks = await Promise.all(files.map(async (path) => await cache.match(absolute(path), { ignoreVary: true }) ? null : path));
    const missing = checks.filter(Boolean);
    return { type: "JOBS_CACHE_STATUS", ready: !missing.length, missing, cacheName, buildId };
  }
  self.addEventListener("install", (event) => event.waitUntil((async () => {
    try {
      await prepare();
      await saveState({ createdAt: Date.now(), firstInstall: !self.registration.active, active: false });
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })()));
  self.addEventListener("activate", (event) => event.waitUntil((async () => {
    const current = await readState(cacheName);
    const names = (await caches.keys()).filter((name) => ownCache(name) && name !== cacheName);
    const candidates = await Promise.all(names.map(async (name) => ({ name, state: await readState(name) })));
    const active = candidates.filter((item) => item.state.active).sort((a, b) => (b.state.activatedAt || 0) - (a.state.activatedAt || 0));
    const legacy = candidates.filter((item) => item.name.startsWith("jobs-v2-"));
    const previous = active[0]?.name || legacy.at(-1)?.name || null;
    await saveState({ ...current, active: true, activatedAt: Date.now(), previous });
    await Promise.all(candidates.filter((item) => item.name !== previous && !(item.state.createdAt > current.createdAt)).map((item) => caches.delete(item.name)));
    if (current.firstInstall || current.requestedActivation) {
      await self.clients.claim();
    }
  })()));
  const trustedClient = (source) => {
    if (!source || source.type !== "window" || !source.id) return false;
    try {
      const url = new URL(source.url);
      return url.origin === self.location.origin && url.href.startsWith(scope);
    } catch {
      return false;
    }
  };
  self.addEventListener("message", (event) => {
    if (!trustedClient(event.source)) return;
    const reply = (value) => event.ports?.[0]?.postMessage(value);
    const type = event.data?.type;
    if (type === "JOBS_CLAIM_CLIENT") {
      event.waitUntil(self.clients.claim());
      return;
    }
    if (type === "JOBS_CACHE_STATUS") {
      event.waitUntil(cacheStatus().then(reply).catch(() => reply({ type, ready: false, error: "Offline cache could not be read." })));
    } else if (type === "JOBS_PREPARE_OFFLINE") {
      event.waitUntil(prepare().then(cacheStatus).then(reply).catch((error) => reply({ type: "JOBS_CACHE_STATUS", ready: false, error: error.message })));
    } else if (type === "JOBS_ACTIVATE_UPDATE") {
      event.waitUntil((async () => {
        const windows = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(trustedClient);
        if (windows.length !== 1 || windows[0].id !== event.source.id) {
          reply({ type, activated: false, blocked: true, message: "Close other Jobs windows and installed copies, then try again." });
          return;
        }
        const current = await readState(cacheName);
        await saveState({ ...current, requestedActivation: true });
        reply({ type, activated: true, blocked: false });
        await self.skipWaiting();
      })().catch(() => reply({ type, activated: false, message: "The update could not be activated. Try again." })));
    }
  });
  self.addEventListener("fetch", (event) => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin) return;
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const hit = await cache.match(request, { ignoreVary: true });
      if (hit) return hit;
      if (hashedAsset(url)) {
        const state = await (statePromise ||= readState(cacheName));
        if (state.previous) {
          const older = await caches.open(state.previous);
          const oldHit = await older.match(request, { ignoreVary: true });
          if (oldHit) return oldHit;
        }
      }
      try {
        return await fetch(request);
      } catch {
        return request.mode === "navigate" ? await cache.match(absolute("./index.html"), { ignoreVary: true }) || Response.error() : Response.error();
      }
    })());
  });
})({cacheName:CACHE,files:FILES,hashes:{"./appearance-init.js":"dd145ef2fd86c7f1079927dc291644527fe379669b14615a4aa3bb3a9101a5ab","./assets/_virtual_jobs-plan-pdf-BLnv3OLP.js":"0b6a119cf0c4a898b88f3b46b2976f71a0bb818f11424e15f38537a873271624","./assets/_virtual_jobs-zone-editor-Bm9BGgmd.js":"eade6d79b37348d183aa4b6528888b676c32542ac0f3c270552ff89def3c2a35","./assets/html2canvas.esm-DXEQVQnt.js":"7b07a9ca175c614e8e7de447198d35b0d161dd50db2c63b5f7fd6ea0e1e876f2","./assets/index-BkB3JRmN.css":"731e102e657dfcd83982eea08f30565c26fc591c29b7e0540eeaa60cbf7c8691","./assets/index-COH1q3yK.js":"3934e512c8efb7dd7786b12e2f0ed2318145ad115408607846eba6876eddb5da","./assets/index.es-Bss5gnLs.js":"43bde82c0184d53e547cfba1bc40e048df9738b87900a532789a4a070c0e1505","./assets/office-practice-BBEoR5b4.js":"15ac035dd092d09284a64c0763c31a4f0e3d5ea93fae04bf38567b3ccb499026","./assets/purify.es-DxdA0B9h.js":"d47511346960b1210a33e678ff8cdb15777bc462404cb2c3a4eb6996f4e9ada2","./assets/toolbox-CTJc21ng.js":"bf58196adda6c57f87e4446c1125d017cd6b0d0eee3ffd374fd890018e72825c","./demo.zonesketch.json":"84ba18f47773e83f9903f7bf61a512f5fed08bd16e5377b8e89e30ebdc2e806d","./findr-logo.png":"b42a020989445ecabf16bd74d431c866353c28da60b3cc6351a12214a6f23dbb","./findr-tools-NOTICE.txt":"0ce5918fd2eb07d16e1ff3435599221910d0be8e4f4cb0b532bc797e2f90fb68","./icon-192.png":"37d18f2ca4d0cbe386e3eb0d9a8736312799e6f01ef170d6634f1019c0814102","./icon-512.png":"3b4e8943248d7fd41f35a348b35fa65f6237754aa4203ece0b287e0933aba4b2","./icon.svg":"5f627164ef5e8a59a6055910228dcc0f33dfbd3c3b114d46aa0b7098fbc90228","./index.html":"b3328d27c9b717b703e6e9a68d604d401ca6e6ac68db5ed140c9d9da72945f05","./jobs-about-banner.png":"8fdc85956fddbe69cc7a8e9509bc8aea80d9dc133be02d623785865f1f444208","./jobs-dashboard-banner.png":"85ab10cd8964a6807900636e4c5f44d2414f7ec8537456b25c59f70b7d015122","./jobs-intro.css":"48d7836738c2a0e8f406a4cbecb310aa5a1ab834fabcc08a231ac404a96dfcdc","./jobs-intro.js":"1db8a1e84c2c40a01a237bde71e4212b7e7d7f1f0fe1066252489c866442aedd","./jobs-logo.webp":"27a7354c9b529f23ab9bbe9092201e8ecce83b2df9c5866da4f5fae863135d8a","./jobs-share-banner.png":"91024f02e16155801b95870a897bbc893ffe43b33bc6043f927607e265f1bc8e","./jobs-tasks-banner.png":"a871f5cda1a2774f7204f3a05aec152bedb722aaeacd246f5c1d8ffa9cde0b01","./jobs-timesheets-banner.png":"b9c3b2a717c7fb7f3e903807c97641236499adc60599dc5f78af8a974ea730d1","./jobs-touch-colour.png":"fe690acb5a5613c5b00494e40b4a481db21be0deeebb3b4535b4da1c998966e7","./manifest.webmanifest":"049dbbb2cf3cb35bbfec997cbbdfa2374b6b5f2a9e8cca9908b4420ef413fb8c","./pdf-runtime-NOTICE.txt":"b34e487ff2a7bc61939f72fb5e4b41c70f3a17e12ddff71df4cc933cbb82f553","./sample-cover.jpg":"6eab8c06ac9332238757b1354e98323e3876272ba4035ad66424603594d87b09","./sample-showcase.webp":"aa29a4ed71524743754109b85dbdaae94170bcdf227f84582f1e835f9e5ee406","./zone-sketch-logo.png":"330941de836307d0b0f47d3e9ea49b43805677626110f5d774f7912ea4b782d1","./zonesketch-LICENSE.txt":"67e37253ced833a52327d083e8fb460a7eacf879c95006f24c0dfe2b9edd96d9","./zonesketch-NOTICE.txt":"20a76555d51a045152777abfb3a6f02c1b3038174bca494f4d80b3fa14c1f006","./":"b3328d27c9b717b703e6e9a68d604d401ca6e6ac68db5ed140c9d9da72945f05","./offline-manifest.json":"1becb45fa4bad970101300cae8235d7d211f7392523f8ba0944eea73f3632bb6"},buildId:"d749847ec78765e96fec"});
