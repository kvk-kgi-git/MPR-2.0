/*
  MPR 2.0: add staff profile pictures (with placeholder) to index.html and Code.gs

  Usage (in the folder that has your files):
      node apply-profile.js

  - Patches index.html and Code.gs if they are in the same folder (a missing one is skipped).
  - Saves a backup first: index.html.bak / Code.gs.bak
  - Stops with a clear message if a line it needs is not found, and changes nothing in that file.
*/
const fs = require('fs');

/* ---------------- index.html ---------------- */
const CSS = String.raw`
        /* ===== NEW: staff profile picture ===== */
        .av {
            flex: none;
            width: var(--s, 44px);
            height: var(--s, 44px);
            border-radius: 50%;
            display: grid;
            place-items: center;
            overflow: hidden;
            position: relative;
            background: var(--grad);
            color: #fff;
            font-weight: 700;
            font-size: calc(var(--s, 44px) * .38);
            line-height: 1;
            letter-spacing: .5px;
            border: 2px solid rgba(255, 255, 255, .9);
            box-shadow: 0 4px 12px rgba(13, 74, 49, .25);
            user-select: none
        }

        .av img {
            position: absolute;
            inset: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block
        }

        .av svg {
            display: block
        }

        .who {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 12px;
            text-align: left;
            margin: 2px 0 4px
        }

        .who .wt {
            min-width: 0
        }

        .who .wel {
            font-size: 18px;
            line-height: 1.2
        }

        body.adm .who .wel {
            font-size: clamp(22px, 5.5vw, 34px)
        }

        .srow .who2 {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
            flex: 1
        }

        .srow .who2>div {
            min-width: 0
        }

        .pill {
            display: inline-flex;
            align-items: center;
            gap: 6px
        }

        .pill .av {
            border-width: 1px;
            box-shadow: none
        }

        @media (min-width: 900px) {
            .who {
                gap: 16px
            }

            .who .wel {
                font-size: 22px
            }

            .hdr .av {
                --s: 76px !important
            }
        }
    </style>`;

const HELPERS = String.raw`
        /* staff profile picture: photo if given, else assets/images/staff/<designation>.jpg, else initials, else a silhouette */
        const photoUrl = p => {
            p = String(p || '').trim(); if (!p) return '';
            const m = p.match(/(?:\/d\/|[?&]id=)([\w-]{20,})/);
            if (m && /drive\.google\.com|docs\.google\.com/.test(p)) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w256';
            if (/^(https:|data:image\/)/.test(p)) return p;
            if (/\.(jpe?g|png|webp)$/i.test(p)) return p.includes('/') ? p : 'assets/images/staff/' + p;
            return ''
        };
        const initials = n => { const w = String(n || '').replace(/\b(Dr|Mr|Mrs|Ms|Er|Shri|Smt|Thiru)\.?\s/gi, '').trim().split(/\s+/).filter(Boolean); return w.length ? (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase() : '' };
        const SIL = '<svg viewBox="0 0 24 24" width="60%" height="60%" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21c0-4.7 3.8-7.5 8.5-7.5s8.5 2.8 8.5 7.5z"/></svg>';
        function avatar(u, size) {
            u = u || {}; const px = { xs: 22, sm: 40, md: 52, lg: 64 }[size] || 44, ini = initials(u.name);
            const e = h('div', { class: 'av', style: '--s:' + px + 'px', role: 'img', 'aria-label': u.name || 'Staff' });
            const ph = () => { e.classList.add('ph'); if (ini && px >= 36) e.textContent = ini; else e.innerHTML = SIL };
            const own = photoUrl(u.photo), slug = String(u.desig || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
            const src = own || (slug ? 'assets/images/staff/' + slug + '.jpg' : '');
            if (!src) { ph(); return e }
            const im = h('img', { alt: '', loading: 'lazy', referrerpolicy: 'no-referrer' });
            im.onerror = ph; im.src = src; e.append(im);
            return e
        }`;

const HTML_EDITS = [
    ['</style>', CSS],
    [String.raw`const ymd = t => t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());`,
     String.raw`const ymd = t => t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());` + '\n' + HELPERS],
    [String.raw`h('b', { class: 'wel' }, 'Welcome to MPR 2.0'), h('div', { class: 'sub' }, d.user.name + ', ' + d.user.desig),`,
     String.raw`h('div', { class: 'who' }, avatar(d.user, 'lg'), h('div', { class: 'wt' }, h('b', { class: 'wel' }, 'Welcome to MPR 2.0'), h('div', { class: 'sub' }, d.user.name + ', ' + d.user.desig))),`],
    [String.raw`h('b', { class: 'wel' }, 'Admin panel'), h('div', { class: 'sub' }, d.user.name + ', ' + d.user.desig),`,
     String.raw`h('div', { class: 'who' }, avatar(d.user, 'lg'), h('div', { class: 'wt' }, h('b', { class: 'wel' }, 'Admin panel'), h('div', { class: 'sub' }, d.user.name + ', ' + d.user.desig))),`],
    [String.raw`return h('div', { class: 'srow' }, h('div', {}, h('b', {}, s.name), h('div', { class: 'mut' }, s.desig)),`,
     String.raw`return h('div', { class: 'srow' }, h('div', { class: 'who2' }, avatar(s, 'sm'), h('div', {}, h('b', {}, s.name), h('div', { class: 'mut' }, s.desig))),`],
    [String.raw`{ class: 'pill ' + (s.status === 'Submitted' ? 'ok' : 'no') }, `,
     String.raw`{ class: 'pill ' + (s.status === 'Submitted' ? 'ok' : 'no') }, avatar(s, 'xs'), `]
];

/* ---------------- Code.gs ---------------- */
const GS_EDITS = [
    [String.raw`const VARS = '!variables'; // sheet name`,
     String.raw`const VARS = '!variables'; // sheet name
// Staff photo: assets/images/staff/<designation>.jpg in the GitHub repo (e.g. soil-science.jpg)
const photo_ = d => 'assets/images/staff/' + String(d || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') + '.jpg';`],
    [String.raw`const quiet = msg => ({ user: { name: u.name, desig: u.desig }, admin: true,`,
     String.raw`const quiet = msg => ({ user: { name: u.name, desig: u.desig, photo: photo_(u.desig) }, admin: true,`],
    [String.raw`user: { name: u.name, desig: u.desig }, admin: isAdmin_(u), period: per,`,
     String.raw`user: { name: u.name, desig: u.desig, photo: photo_(u.desig) }, admin: isAdmin_(u), period: per,`],
    [String.raw`status: String(r[4]).trim() }))`,
     String.raw`status: String(r[4]).trim(), photo: photo_(r[1]) }))`]
];

/* ---------------- apply ---------------- */
const JOBS = [['index.html', HTML_EDITS, 'function avatar('], ['Code.gs', GS_EDITS, 'const photo_ =']];
let failed = false;
for (const [file, edits, marker] of JOBS) {
    if (!fs.existsSync(file)) { console.log('Skipped (not found here): ' + file); continue; }
    let s = fs.readFileSync(file, 'utf8');
    if (s.includes(marker)) { console.log(file + ': already patched, nothing to do'); continue; }
    try {
        for (const [find, repl] of edits) {
            const n = s.split(find).length - 1;
            if (n !== 1) throw new Error('expected 1 match but found ' + n + ' for:\n  ' + find.slice(0, 110));
            s = s.replace(find, () => repl);
        }
        fs.writeFileSync(file + '.bak', fs.readFileSync(file));
        fs.writeFileSync(file, s);
        console.log(file + ': patched (backup saved as ' + file + '.bak)');
    } catch (e) {
        failed = true;
        console.error(file + ': NOT changed. ' + e.message);
    }
}
process.exit(failed ? 1 : 0);
