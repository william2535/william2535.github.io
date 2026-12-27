// Field labels v1 · same dependency-free module in Jobs, Zone Sketch and FINDR.
// An input is a disposable projection. Never use a display name as a record key.
(function (root) {
  'use strict';
  const text = v => (typeof v === 'string' || Number.isFinite(v)) ? String(v).trim().replace(/\s+/g, ' ') : '';
  const key = v => text(v).toLowerCase();
  const distinct = parts => {
    const seen = new Set();
    return parts.map(text).filter(p => p && !seen.has(key(p)) && seen.add(key(p))).join(' · ');
  };
  const templates = ['full', 'short', 'detail'];
  const codes = [
    [/manual call|^mcp$/i, 'MCP'], [/smoke/i, 'SD'], [/heat/i, 'HD'],
    [/emergency light/i, 'EL'], [/camera|cctv/i, 'CAM'], [/pir|passive infra/i, 'PIR'],
    [/reader/i, 'RDR'], [/door contact/i, 'DC'], [/panel/i, 'PNL'],
    [/sounder/i, 'SND'], [/detector/i, 'DET']
  ];
  function codeFor(type) {
    const initials = type.split(/[^A-Za-z0-9]+/).map(w => w[0]).join('').toUpperCase();
    return codes.find(([pattern]) => pattern.test(type))?.[1] ||
      (initials.length > 1 ? initials.slice(0, 5) : type.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0, 3)) || 'DEV';
  }
  function component(value, prefix, width) {
    const s = text(value);
    if (!s) return '';
    const digits = s.match(/^(?:L(?:oop)?|A(?:ddress)?)?\s*0*(\d+)$/i);
    return digits ? prefix + digits[1].padStart(width, '0') : prefix + s;
  }
  function plan(rows, options = {}) {
    const high = new Map(), patterns = new Map(), reserved = new Set();
    const data = rows.map(row => {
      const type = text(row.type) || 'Device', existing = text(row.label);
      const meta = row.meta || {};
      const changed = existing && existing !== text(meta.generated);
      const manual = !!(existing && (row.manual === true || (row.manual !== false && (meta.manual || changed || meta.version !== 1))));
      const family = JSON.stringify([key(row.site || options.site), key(type)]);
      const code = text(row.code) || codeFor(type);
      const reference = text(row.reference);
      const candidate = (reference || (manual && existing) || '').match(/^([a-z][a-z0-9]{0,7}?[ -]?)(\d{1,6})$/i);
      const match = candidate && !/^(?:L\d+A|Z\d+D|Room |Zone |Floor )$/i.test(candidate[1]) ? candidate : null;
      const known = meta.version === 1 && Number.isSafeInteger(meta.number) && meta.number > 0 && meta.number < 1e8;
      const n = known ? meta.number : Number(match?.[2]) || 0;
      high.set(family, Math.max(high.get(family) || 0, n));
      if (reference) reserved.add(key(reference));
      if (manual) reserved.add(key(existing));
      // Adopt a site's established compact prefix only where it is unambiguous.
      if (match) {
        if (!patterns.has(family)) patterns.set(family, new Map());
        const map = patterns.get(family);
        map.set(match[1], Math.max(map.get(match[1]) || 0, match[2][0] === '0' ? match[2].length : 2));
      }
      return {row, type, existing, manual, family, code, reference, n, meta};
    });
    const issues = new Map();
    function check(category, k, record) {
      if (!k) return;
      const id = category + ':' + k, other = issues.get(id);
      if (other) {
        for (const item of [other, record]) if (!item.conflicts.includes(category)) item.conflicts.push(category);
      } else issues.set(id, record);
    }
    return data.map(({row:r, type, existing, manual, family, code, reference, n, meta}) => {
      const pattern = patterns.get(family);
      const [prefix, width] = pattern?.size === 1 ? [...pattern][0] : [code, 2];
      const format = num => prefix + String(num).padStart(width, '0');
      if (!n) {
        n = high.get(family) + 1;
        while (reserved.has(key(format(n)))) n++;
        high.set(family, n);
      }
      const ref = reference || (meta.version === 1 && text(meta.ref)) || format(n);
      reserved.add(key(ref));
      const loop = component(r.loop,'L',1), address = component(r.address,'A',3);
      const point = [loop,address].filter(Boolean).join(' ');
      const zone = text(r.zone);
      const area = /^\d+$/.test(zone) ? 'Zone ' + zone : zone;
      const room = distinct([r.room, r.location]);
      const site = r.site || options.site, building = r.building || options.building;
      const number = String(n).padStart(2, '0');
      const full = distinct([building,r.floor,r.panel,point,room || area,type + ' ' + number]);
      const short = distinct([room || r.floor || area,ref]);
      const detail = distinct([site,building,r.floor,room,area,r.system,r.panel,point,type,ref]);
      const template = templates.includes(r.template) ? r.template : templates.includes(options.template) ? options.template : 'full';
      const generated = {short, full, detail}[template];
      const out = {id:r.id, ref, full, short, detail, label:manual ? existing : generated, conflicts:[],
        meta:{version:1,manual,generated,number:n,code,ref,template}};
      const siteKey = key(site);
      if (!text(r.id)) out.conflicts.push('Missing identity');
      check('Duplicate identity', key(r.id), out);
      check('Duplicate label', JSON.stringify([siteKey,key(out.label)]), out);
      if (reference) check('Check reference',JSON.stringify([siteKey,key(r.panel),key(reference)]),out);
      if (address) check('Check address',JSON.stringify([siteKey,key(r.panel),key(loop),key(address)]),out);
      return out;
    });
  }
  root.FieldLabels = Object.freeze({version:1,plan,codeFor});
})(globalThis);
