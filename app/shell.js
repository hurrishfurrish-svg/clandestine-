const ICON_ATTRS = 'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const TABS = [
    { id: 'library', label: 'Library', icon: '<path d="M4 5h4v14H4zM10 5h4v14h-4zM16.5 6.5l3.8-1 2 13.3-3.8 1z"/>' },
    { id: 'write', label: 'Write', icon: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3"/>' },
    { id: 'lexicon', label: 'Lexicon', icon: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>' },
    { id: 'me', label: 'Me', icon: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>' }
];
const SHELL_CSS = `
.tabbar{position:fixed;left:0;right:0;bottom:0;z-index:30;height:calc(68px + env(safe-area-inset-bottom,0px));padding:6px 8px env(safe-area-inset-bottom,0px);box-sizing:border-box;background:var(--surface);border-top:1px solid var(--line);display:grid;grid-template-columns:repeat(4,1fr);transition:transform .2s}
body.reading .tabbar{transform:translateY(110%)}
.tabbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:56px;border:0;background:transparent;color:var(--muted);font:500 12px/1 var(--font-ui);cursor:pointer;border-radius:12px}
.tabbar .tbpill{width:56px;height:30px;border-radius:15px;display:grid;place-items:center;transition:background-color .15s}
.tabbar button[aria-current="page"]{color:var(--accent);font-weight:600}
.tabbar button[aria-current="page"] .pill{background:var(--accent-soft)}
.tabbar button:focus-visible{outline:3px solid var(--accent);outline-offset:-3px}
body.has-tabbar .app{padding-bottom:calc(76px + env(safe-area-inset-bottom,0px))}
body.has-tabbar .top .seg{display:none}
.drawer.fromtab{width:100%;max-width:100%;bottom:calc(68px + env(safe-area-inset-bottom,0px))}
#dScrim.fromtab{display:none}
`;
function byId(id) {
    return document.getElementById(id);
}
function click(el) {
    if (el instanceof HTMLElement) {
        el.click();
        return true;
    }
    return false;
}
function modeOf() {
    const app = byId('app');
    return app && app.getAttribute('data-mode') === 'read' ? 'read' : 'write';
}
function drawerIsOpen() {
    const d = byId('drawer');
    return !!d && d.classList.contains('open');
}
class Shell {
    constructor() {
        this.buttons = new Map();
        this.drawerTab = null;
        this.bar = document.createElement('nav');
        this.bar.className = 'tabbar ui';
        this.bar.setAttribute('aria-label', 'Main');
        TABS.forEach((t) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.innerHTML = '<span class="tbpill"><svg ' + ICON_ATTRS + '>' + t.icon + '</svg></span><span>' + t.label + '</span>';
            b.addEventListener('click', () => this.go(t.id));
            this.bar.appendChild(b);
            this.buttons.set(t.id, b);
        });
    }
    mount() {
        const style = document.createElement('style');
        style.textContent = SHELL_CSS;
        document.head.appendChild(style);
        document.body.appendChild(this.bar);
        document.body.classList.add('has-tabbar');
        const drawer = byId('drawer');
        if (drawer) {
            new MutationObserver(() => this.sync()).observe(drawer, { attributes: true, attributeFilter: ['class'] });
        }
        const app = byId('app');
        if (app) {
            new MutationObserver(() => this.sync()).observe(app, { attributes: true, attributeFilter: ['data-mode'] });
        }
        this.sync();
    }
    closeDrawer() {
        if (drawerIsOpen())
            click(byId('dClose'));
    }
    openPanel(panel, tab) {
        const drawer = byId('drawer');
        if (!drawer)
            return;
        if (!drawerIsOpen())
            click(byId('menuBtn'));
        window.setTimeout(() => {
            if (drawer.classList.contains('inpanel'))
                click(byId('dBack'));
            window.setTimeout(() => {
                var _a;
                click(document.querySelector('.tab[data-panel="' + panel + '"]'));
                this.drawerTab = tab;
                drawer.classList.add('fromtab');
                (_a = byId('dScrim')) === null || _a === void 0 ? void 0 : _a.classList.add('fromtab');
                this.sync();
            }, 40);
        }, 40);
    }
    go(tab) {
        if (tab === 'library' || tab === 'write') {
            this.drawerTab = null;
            this.closeDrawer();
            const want = tab === 'library' ? 'read' : 'write';
            click(document.querySelector('[data-mode-btn="' + want + '"]'));
            this.sync();
            return;
        }
        if (tab === 'lexicon')
            this.openPanel('lex', 'lexicon');
        else
            this.openPanel('account', 'me');
    }
    sync() {
        const open = drawerIsOpen();
        const drawer = byId('drawer');
        if (!open) {
            this.drawerTab = null;
            if (drawer && drawer.classList.contains('fromtab'))
                drawer.classList.remove('fromtab');
            const scrim = byId('dScrim');
            if (scrim && scrim.classList.contains('fromtab'))
                scrim.classList.remove('fromtab');
        }
        const current = this.drawerTab && open ? this.drawerTab : modeOf() === 'read' ? 'library' : 'write';
        this.buttons.forEach((b, id) => {
            if (id === current)
                b.setAttribute('aria-current', 'page');
            else
                b.removeAttribute('aria-current');
        });
    }
}
function start() {
    if (document.body.classList.contains('has-tabbar'))
        return;
    new Shell().mount();
}
if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', start);
else
    start();
export {};
