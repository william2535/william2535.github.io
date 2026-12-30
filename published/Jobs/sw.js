const CACHE="jobs-v3-a010b2a396ae4b2ff76c"; const FILES=["./","./appearance-init.js","./assets/_virtual_jobs-plan-pdf-BLnv3OLP.js","./assets/_virtual_jobs-zone-editor-BG7oIeaf.js","./assets/ade-accenta-optima-BFm3h85n.json","./assets/galaxy-dimension-CtunnuRM.json","./assets/hkc-quantum70-BEIVSmSw.json","./assets/html2canvas.esm-DXEQVQnt.js","./assets/index.es-C-29xNvM.js","./assets/keypadPractice-C_gr9tTD.js","./assets/keypadPractice-CdGkKCFj.css","./assets/main-Cer87sqr.css","./assets/main-Dfr166-O.js","./assets/menvier-mseries-CyoqipPJ.json","./assets/office-practice-B05GS0gF.js","./assets/orisec-cp-EQwpaEv7.json","./assets/purify.es-DxdA0B9h.js","./assets/pyronix-enforcer-DCAV1M-1.json","./assets/quick-guides-BQHAhfKa.js","./assets/quick-guides-Dk6HyMFY.css","./assets/risco-lightsys2-NfUlbKIG.json","./assets/scantronic-ion-C2GspIO0.json","./assets/texecom-premier-elite-6rKjLKJO.json","./assets/toolbox-C5cRr1q6.js","./data/conventional-fire.json","./data/gent-lessons.json","./data/gent-nano-lessons.json","./data/gent-nano.json","./data/gent-vigilon.json","./data/menu-maps/c-tec-cfp-standard.json","./data/menu-maps/gent-nano.json","./data/menu-maps/gent-vigilon.json","./data/menu-maps/kentec-sigma-cp.json","./data/menu-maps/minerva.json","./data/menu-maps/twinflex.json","./data/menu-maps/xfp.json","./data/minerva-mx.json","./data/twinflex.json","./data/xfp.json","./demo-location-photos/locations-1.json","./demo-location-photos/locations-2.json","./demo-location-photos/locations-3.json","./demo-location-photos/locations-4.json","./demo-location-photos/locations-5.json","./demo-location-photos/locations-6.json","./demo-location-photos/locations-7.json","./demo-location-photos/locations-8.json","./demo-location-photos/locations-9.json","./demo.zonesketch.json","./emulator-photos/ade-accenta-optima.webp","./emulator-photos/c-tec-cfp-standard.webp","./emulator-photos/c-tec-xfp16.webp","./emulator-photos/c-tec-xfp32.webp","./emulator-photos/fike-duonet.webp","./emulator-photos/fike-twinflexpro2.webp","./emulator-photos/galaxy-dimension.webp","./emulator-photos/gent-classic.webp","./emulator-photos/gent-nano.webp","./emulator-photos/gent-plus.webp","./emulator-photos/gent-sentri-one.webp","./emulator-photos/hkc-quantum70.webp","./emulator-photos/kentec-sigma-cp.webp","./emulator-photos/menvier-mseries.webp","./emulator-photos/minerva-mx.webp","./emulator-photos/minerva-mx2.webp","./emulator-photos/morley-dx.webp","./emulator-photos/mxpro4.webp","./emulator-photos/mxpro5.webp","./emulator-photos/notifier-pearl.webp","./emulator-photos/orisec-cp.webp","./emulator-photos/pyronix-enforcer.webp","./emulator-photos/risco-lightsys2.webp","./emulator-photos/scantronic-ion.webp","./emulator-photos/texecom-premier-elite.webp","./findr-logo.png","./findr-tools-NOTICE.txt","./icon-192.png","./icon-512.png","./icon.svg","./index.html","./jobs-about-banner.png","./jobs-dashboard-banner.png","./jobs-intro.css","./jobs-intro.js","./jobs-logo.webp","./jobs-share-banner.png","./jobs-tasks-banner.png","./jobs-timesheets-banner.png","./jobs-touch-colour.png","./keypad-practice.html","./manifest.webmanifest","./panels/c-tec-cfp-standard.webp","./panels/c-tec-xfp-16-zone.webp","./panels/c-tec-xfp-32-zone.webp","./panels/fike-twinflexpro2.webp","./panels/kentec-sigma-cp.webp","./panels/tyco-minerva-mx.webp","./panels/tyco-minerva-mx2.webp","./pdf-runtime-NOTICE.txt","./sample-cover.jpg","./sample-showcase.webp","./trainer-assets/twinflex-pro2-front-source.png","./trainer-assets/xfp-16-fascia.png","./trainer-assets/xfp-32-fascia.png","./trainer-assets/xfp-32-instructions.png","./zone-sketch-logo.png","./zonesketch-LICENSE.txt","./zonesketch-NOTICE.txt","./offline-manifest.json"];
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
})({cacheName:CACHE,files:FILES,hashes:{"./appearance-init.js":"dd145ef2fd86c7f1079927dc291644527fe379669b14615a4aa3bb3a9101a5ab","./assets/_virtual_jobs-plan-pdf-BLnv3OLP.js":"0b6a119cf0c4a898b88f3b46b2976f71a0bb818f11424e15f38537a873271624","./assets/_virtual_jobs-zone-editor-BG7oIeaf.js":"8c7564217a889330a52184594c81bbb79ad608ca16520c728448a6c7bf8822e9","./assets/ade-accenta-optima-BFm3h85n.json":"066872cdd8fe55719702e7e4402b979dd360346398c774f8ecfd91656b2f1952","./assets/galaxy-dimension-CtunnuRM.json":"7130c14eb9d08f5c78146a2fab546109d6bea977794d2944b1860988c2adfb5c","./assets/hkc-quantum70-BEIVSmSw.json":"8bd312abbc5556ba806c893d1d470eae22fc176a4a5930266f6d45c46177c697","./assets/html2canvas.esm-DXEQVQnt.js":"7b07a9ca175c614e8e7de447198d35b0d161dd50db2c63b5f7fd6ea0e1e876f2","./assets/index.es-C-29xNvM.js":"7ce5a10738b61401e6592d4ea4885182025b5185aacc6168869605be4f15637b","./assets/keypadPractice-C_gr9tTD.js":"6de4e2e5eec6b3371d5a34523f3a773436e3793f945e3e59564c24a8331310e2","./assets/keypadPractice-CdGkKCFj.css":"06579edc913097c2672fc8a6c4b38b5ac756789e530606ae6628c83baacc98d9","./assets/main-Cer87sqr.css":"d674bf80b94c3079fb74a4009da14fc89444e90fbb8284e25df68e7fde016f0a","./assets/main-Dfr166-O.js":"85ebfad8431c1f5e5900e02b578c9e2c91bd8640c8de12517434dbe206d4234a","./assets/menvier-mseries-CyoqipPJ.json":"1570087d72ed53e165abfa8136886f7deaf89a8a6a4b01a9aa8a3ec3bac1adb2","./assets/office-practice-B05GS0gF.js":"eed5299a15af77bbb8429e4571c827ede01a76899d4d88025381657868702c93","./assets/orisec-cp-EQwpaEv7.json":"b247adb88711d3c36ad6762b69b59c83c2c4902aca1b4ffb76df9a4fa5041977","./assets/purify.es-DxdA0B9h.js":"d47511346960b1210a33e678ff8cdb15777bc462404cb2c3a4eb6996f4e9ada2","./assets/pyronix-enforcer-DCAV1M-1.json":"983726a0462371ebcab8c0fbd324e7f308ed76b70d2d9b788e56326da295d3c2","./assets/quick-guides-BQHAhfKa.js":"d2a32840421496e872ade591618d2fa5c33797605d1aec04301717e5a90757d0","./assets/quick-guides-Dk6HyMFY.css":"4505a9241f4252f2fc8039aba94c8114a51c5cf1f65b7bd873721c4b30eb0afd","./assets/risco-lightsys2-NfUlbKIG.json":"eecacfba9c7ac51dfc95c2eba39c75f560280c64957c122c9cb5e4d691b275cf","./assets/scantronic-ion-C2GspIO0.json":"fb23ee567b83f40da230541627ad02e6314b43132d9b03d7b70de2fa96d09476","./assets/texecom-premier-elite-6rKjLKJO.json":"a47f40ef7f4b30dfb14bbbbbb6ea01fc9178d4df3814e5a00684dbb8f22bff94","./assets/toolbox-C5cRr1q6.js":"84645f6de59019bd9f2a6dc036f6cfb969f73c713bf0aef470132328112f249a","./data/conventional-fire.json":"28e9d860e3c832459006df43fb993c832cb3ee3c26e8f8679a4f31f17846e532","./data/gent-lessons.json":"59ba43c64590f821bf4118826d1f01aa7c1d2ce42f8df4b0ff859132db6d50d9","./data/gent-nano-lessons.json":"bc4f81dce0580d7433c313a4490ce2c854f8825097e072781581b4b860187c7b","./data/gent-nano.json":"c7ffb137e87e1c655d1faa86c516b53b2cc7abd66504510a2d8645ea406888ac","./data/gent-vigilon.json":"2c29cdb253fe940e1468f908311379a32950defd6ba3968136d0b310f56af0a9","./data/menu-maps/c-tec-cfp-standard.json":"26b24a882eed2e6de9a2da08814365c484388789fbd1e2fd995f34a0f917d46d","./data/menu-maps/gent-nano.json":"33ac95254579b0a170a7ab606f1a123f6a9b595caeb94b1e7dba24be6f8a3ab6","./data/menu-maps/gent-vigilon.json":"a7b2ff357f13971d34c995a82717a0b6455917bc74f7fde8239e9d31832ee47a","./data/menu-maps/kentec-sigma-cp.json":"f099bbcd833bb7162358eec6ce74aad8f9eead6ee79edc4c6ea86dd3314e7f0a","./data/menu-maps/minerva.json":"437967a80e1cc9c4ff2a8bbb91252fe7e598effbf3f44234c3a7f12b9c43b351","./data/menu-maps/twinflex.json":"b8527b58561ed6f538a23e2600fed2ebac3f0bc1f766676ceb8e9c6a16474fc7","./data/menu-maps/xfp.json":"ff71b3a7a6cecd9dafd4641e90a25f7499e1401c9bbce5cc3522d685c26804f2","./data/minerva-mx.json":"2870affbf9c3fcc516c181a6f7afada33d13525aff178bb85cb5ed574583fbcc","./data/twinflex.json":"b0fd8530026d93e3ac65ef3ec11baf2c486b6b42daa987de9eb796a3eeb25730","./data/xfp.json":"40c692dbe28627e16e41adef548381cb1202deb3b4b0d6c7ee21f3a0b723c4bb","./demo-location-photos/locations-1.json":"9945726eb8df14a298e60b799a55a6b51764479a87759838904d61c4058b1cd7","./demo-location-photos/locations-2.json":"2c3375dd1edfe4ab450b4c889d46e8a53d2fef8bf9f21f86bf029a2b67860acd","./demo-location-photos/locations-3.json":"ad96cc004f3a673b29ee7992d14f87eee7d5ac7dbd742e277bffbfd080ee2327","./demo-location-photos/locations-4.json":"a1618447367d306782f0e3592834f5c37d2cad23e87ffde9520b77cece3f07ce","./demo-location-photos/locations-5.json":"2f68ab437a9662eb73e2928657ca8638f648426351e15a230dacac174db0d425","./demo-location-photos/locations-6.json":"784e2023cbc6efba75d3f65ce1283830cca6d5498a98ca5b609dd53b4f3f9196","./demo-location-photos/locations-7.json":"77fd2f71c7447849a003d6887e6c5434df385a03b50e06d32f10def68b539551","./demo-location-photos/locations-8.json":"f3c4efd497970f76763f989a5342f185fcb847dd920ddbc78113dd8b0f188b9f","./demo-location-photos/locations-9.json":"b019611c4f6838532875b7255f3d8abda1b4a40155d41959b943ad3f32515a85","./demo.zonesketch.json":"84ba18f47773e83f9903f7bf61a512f5fed08bd16e5377b8e89e30ebdc2e806d","./emulator-photos/ade-accenta-optima.webp":"a1432bf49ba45d6d039590717ce8d8c0bdcfafe7f543a6284d68b712b027b9d8","./emulator-photos/c-tec-cfp-standard.webp":"12b5fbc25f066a1c5c5d246f2d9f55b1a62e004657db9500c7a4e938a26a44f3","./emulator-photos/c-tec-xfp16.webp":"79a0b8d170154ef2c0201fae0c70bdda5f6aa1eb0f129ae07c82313aaea9fab8","./emulator-photos/c-tec-xfp32.webp":"69e8ef74d594ab740c5b6f33ac5dc021d652caf52109ce2df682e1365a90b12f","./emulator-photos/fike-duonet.webp":"e51c81557e5e5d0b88e3a6d0a128b849a07eaa6dfe0309a19efa784be454396b","./emulator-photos/fike-twinflexpro2.webp":"783aee2a8875d36988cd290e5918c9b00b0ec149835560486aa7f10fe5408b6a","./emulator-photos/galaxy-dimension.webp":"0cb1c70d9aa0b6dff22ee4d897444a51d1cb9ffbf66b5158dfaed2cca0151503","./emulator-photos/gent-classic.webp":"acadc9fbdb9a63a7236b64e8c8b594100d388e7fb8a398693ab9fa284fe34968","./emulator-photos/gent-nano.webp":"b9cb9e45d5d56f3740a99bc2a15e19a430341b223b3bcfe354c37c6861d7a173","./emulator-photos/gent-plus.webp":"b8f930335e16fba111085674250e82fb16ae2e5dc4845a113fac05c413050eaa","./emulator-photos/gent-sentri-one.webp":"a7b8f0b04746eeb88446d16921db6b914a8016f5f95c041e62d2e50131cde391","./emulator-photos/hkc-quantum70.webp":"95d181dc27a6b05fcb037a377ae02911ef57451c83058a84708b2c6566246980","./emulator-photos/kentec-sigma-cp.webp":"e5aca2695f7d28224f86c19665d9ae439093b709b60d2301a9aeaff92821bf2e","./emulator-photos/menvier-mseries.webp":"840eebcf0d003a12df5a3fba23fdf81be36d07b0462a5b2e7850ee6ae9a4d839","./emulator-photos/minerva-mx.webp":"ae0d07de6be12880bace36b51f7a75ab6e9aae5b717929931d72c1f3d8cc9235","./emulator-photos/minerva-mx2.webp":"6e978a711b7037b1b36788ef93bab0d5247e6074739440eea453757988f027c8","./emulator-photos/morley-dx.webp":"9ce04959642931fdb0d951b0521639182e6f7fbbe4e3ec58f07346aa68037008","./emulator-photos/mxpro4.webp":"81aa3f314356a00294a406433c03318e4e6558d55c11939c01bff60eaddc5618","./emulator-photos/mxpro5.webp":"1a2f0cb69193350f32db968e4a081d68b7d164d8bad73dd724f1e412e43786da","./emulator-photos/notifier-pearl.webp":"bd80f0399b651ec08925eebc4b0f94ed17c83481ab4b890ab40ffbb1136aa30f","./emulator-photos/orisec-cp.webp":"29b1cf0d32a16d52d654033042362f317bd1cde7ed36c4d7dba7d3881c4041d0","./emulator-photos/pyronix-enforcer.webp":"451e7353954546e8250a9044bd4ab4618f20fed7a9c9b020c6ef4c626c41e790","./emulator-photos/risco-lightsys2.webp":"a704ad04bb969c6d79a9618ca526faa86e050d175dbd03cd185b06e9bb25654d","./emulator-photos/scantronic-ion.webp":"e1de49e44578500d633911f5708ad71eb7de28d1896635ecae53fe3d1fd3335a","./emulator-photos/texecom-premier-elite.webp":"fefdf53eba0b320aae7067d16c98e98ce2f98706255271e0704a58a38e74f208","./findr-logo.png":"b42a020989445ecabf16bd74d431c866353c28da60b3cc6351a12214a6f23dbb","./findr-tools-NOTICE.txt":"0ce5918fd2eb07d16e1ff3435599221910d0be8e4f4cb0b532bc797e2f90fb68","./icon-192.png":"37d18f2ca4d0cbe386e3eb0d9a8736312799e6f01ef170d6634f1019c0814102","./icon-512.png":"3b4e8943248d7fd41f35a348b35fa65f6237754aa4203ece0b287e0933aba4b2","./icon.svg":"5f627164ef5e8a59a6055910228dcc0f33dfbd3c3b114d46aa0b7098fbc90228","./index.html":"79061a99266e8b616a45f08c80779029c3720a1dbf18a250f93591c9813f70b2","./jobs-about-banner.png":"8fdc85956fddbe69cc7a8e9509bc8aea80d9dc133be02d623785865f1f444208","./jobs-dashboard-banner.png":"85ab10cd8964a6807900636e4c5f44d2414f7ec8537456b25c59f70b7d015122","./jobs-intro.css":"48d7836738c2a0e8f406a4cbecb310aa5a1ab834fabcc08a231ac404a96dfcdc","./jobs-intro.js":"1db8a1e84c2c40a01a237bde71e4212b7e7d7f1f0fe1066252489c866442aedd","./jobs-logo.webp":"27a7354c9b529f23ab9bbe9092201e8ecce83b2df9c5866da4f5fae863135d8a","./jobs-share-banner.png":"91024f02e16155801b95870a897bbc893ffe43b33bc6043f927607e265f1bc8e","./jobs-tasks-banner.png":"a871f5cda1a2774f7204f3a05aec152bedb722aaeacd246f5c1d8ffa9cde0b01","./jobs-timesheets-banner.png":"b9c3b2a717c7fb7f3e903807c97641236499adc60599dc5f78af8a974ea730d1","./jobs-touch-colour.png":"fe690acb5a5613c5b00494e40b4a481db21be0deeebb3b4535b4da1c998966e7","./keypad-practice.html":"1298c36eede24d3e282c700853bb29a1b1d3261e668ee49af41055dc5dbba42f","./manifest.webmanifest":"049dbbb2cf3cb35bbfec997cbbdfa2374b6b5f2a9e8cca9908b4420ef413fb8c","./panels/c-tec-cfp-standard.webp":"12b5fbc25f066a1c5c5d246f2d9f55b1a62e004657db9500c7a4e938a26a44f3","./panels/c-tec-xfp-16-zone.webp":"79a0b8d170154ef2c0201fae0c70bdda5f6aa1eb0f129ae07c82313aaea9fab8","./panels/c-tec-xfp-32-zone.webp":"69e8ef74d594ab740c5b6f33ac5dc021d652caf52109ce2df682e1365a90b12f","./panels/fike-twinflexpro2.webp":"783aee2a8875d36988cd290e5918c9b00b0ec149835560486aa7f10fe5408b6a","./panels/kentec-sigma-cp.webp":"e5aca2695f7d28224f86c19665d9ae439093b709b60d2301a9aeaff92821bf2e","./panels/tyco-minerva-mx.webp":"ae0d07de6be12880bace36b51f7a75ab6e9aae5b717929931d72c1f3d8cc9235","./panels/tyco-minerva-mx2.webp":"6e978a711b7037b1b36788ef93bab0d5247e6074739440eea453757988f027c8","./pdf-runtime-NOTICE.txt":"b34e487ff2a7bc61939f72fb5e4b41c70f3a17e12ddff71df4cc933cbb82f553","./sample-cover.jpg":"6eab8c06ac9332238757b1354e98323e3876272ba4035ad66424603594d87b09","./sample-showcase.webp":"aa29a4ed71524743754109b85dbdaae94170bcdf227f84582f1e835f9e5ee406","./trainer-assets/twinflex-pro2-front-source.png":"de2df2b75716e417eb590e05652f7690d511b0e094f7c966a7b6adb6f34997e0","./trainer-assets/xfp-16-fascia.png":"235e27a34f0629536a7cebbc99ed52a703389a10fe4f3671650f363cdab342a1","./trainer-assets/xfp-32-fascia.png":"4d584516b981ff4cc39ebd3ce34416cbb63e4ea1d189a108caff8c39104e07e8","./trainer-assets/xfp-32-instructions.png":"70de36eaeb35e5e55762a8fecf04d8eb8cc9ca029d50c04998227b173464919c","./zone-sketch-logo.png":"330941de836307d0b0f47d3e9ea49b43805677626110f5d774f7912ea4b782d1","./zonesketch-LICENSE.txt":"67e37253ced833a52327d083e8fb460a7eacf879c95006f24c0dfe2b9edd96d9","./zonesketch-NOTICE.txt":"20a76555d51a045152777abfb3a6f02c1b3038174bca494f4d80b3fa14c1f006","./":"79061a99266e8b616a45f08c80779029c3720a1dbf18a250f93591c9813f70b2","./offline-manifest.json":"1e3c1e91cb85aeb28052e4d1258e4c77cdb556a03f60bebcd9106aec7e2090f4"},buildId:"1659ae20c07a5cb1216f"});
