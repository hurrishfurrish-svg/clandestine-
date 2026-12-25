export {};
/* Clandestine app shell (TypeScript).
   A floating glass nav bar (Library, Write, Lexicon, Me, More) on top of the existing engine in index.html.
   It only clicks controls that already exist, so no data or feature is touched.
   "More" opens the tools sheet, which sits above the bar instead of covering it. */

type TabId = 'library' | 'write' | 'lexicon' | 'me' | 'more' | 'add';

interface TabDef {
  id: TabId;
  label: string;
  icon: string;
}

interface ClandestineUI {
  writeHome: () => void;
}

const ICON_ATTRS =
  'width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';

const TABS: TabDef[] = [
  { id: 'library', label: 'Library', icon: '<path d="M4 5h4v14H4zM10 5h4v14h-4zM16.5 6.5l3.8-1 2 13.3-3.8 1z"/>' },
  { id: 'write', label: 'Write', icon: '<path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3"/>' },
  { id: 'add', label: 'New', icon: '<path d="M12 5v14M5 12h14"/>' },
  { id: 'lexicon', label: 'Lexicon', icon: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>' },
  { id: 'more', label: 'Menu', icon: '<path d="M4 7h16M4 12h16M4 17h16"/>' }
];

/* icons for the tiles in the More sheet, keyed by data-panel */
const TILE_ICONS: Record<string, string> = {
  look: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/>',
  mood: '<path d="M9 18V6l10-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
  stats: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  lex: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>',
  cp: '<path d="M10 7H6v6h4l-2 4M18 7h-4v6h4l-2 4"/>',
  drafts: '<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',
  sparks: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z"/>',
  polish: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
  pace: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  essay: '<path d="M5 5h14M5 10h14M5 15h9M5 20h6"/>',
  poetry: '<path d="M12 3c4 3 6 6 6 9a6 6 0 01-12 0c0-3 2-6 6-9z"/>',
  swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
  voice: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M6 11a6 6 0 0012 0M12 17v4"/>',
  card: '<path d="M4 5h16v14H4zM4 15l5-4 4 3 3-2 4 3"/>',
  export: '<path d="M12 4v12M7 11l5 5 5-5M5 20h14"/>',
  focus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  ai: '<path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4zM18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
  backup: '<path d="M7 18a4 4 0 010-8 5 5 0 019.5-1A4.5 4.5 0 0117 18z"/>',
  account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
};

const SHELL_CSS = '';

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function click(el: Element | null): boolean {
  if (el instanceof HTMLElement) {
    el.click();
    return true;
  }
  return false;
}

function modeOf(): 'write' | 'read' {
  const app = byId('app');
  return app && app.getAttribute('data-mode') === 'read' ? 'read' : 'write';
}

function drawerIsOpen(): boolean {
  const d = byId('drawer');
  return !!d && d.classList.contains('open');
}

function inPanel(): boolean {
  const d = byId('drawer');
  return !!d && d.classList.contains('inpanel');
}

class Shell {
  private bar: HTMLElement;
  private buttons = new Map<TabId, HTMLButtonElement>();
  private drawerTab: TabId | null = null;

  constructor() {
    this.bar = document.createElement('nav');
    this.bar.className = 'tabbar ui';
    this.bar.setAttribute('aria-label', 'Main');
    TABS.forEach((t) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', t.label);
      if (t.id === 'add') b.className = 'tbadd';
      b.innerHTML = '<svg ' + ICON_ATTRS + '>' + t.icon + '</svg><span class="tblab">' + t.label + '</span>';
      b.addEventListener('click', () => this.go(t.id));
      this.bar.appendChild(b);
      this.buttons.set(t.id, b);
    });
  }

  mount(): void {
    if (SHELL_CSS) {
      const style = document.createElement('style');
      style.textContent = SHELL_CSS;
      document.head.appendChild(style);
    }
    document.body.appendChild(this.bar);
    document.body.classList.add('has-tabbar');
    this.addTileIcons();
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

  private addTileIcons(): void {
    document.querySelectorAll<HTMLElement>('.dmenu .tab').forEach((tab) => {
      if (tab.querySelector('.ico')) return;
      const key = tab.getAttribute('data-panel') || (tab.id === 'focusBtn' ? 'focus' : '');
      const path = TILE_ICONS[key];
      if (!path) return;
      const ico = document.createElement('span');
      ico.className = 'ico';
      ico.innerHTML = '<svg ' + ICON_ATTRS + '>' + path + '</svg>';
      tab.insertBefore(ico, tab.firstChild);
    });
  }

  private closeDrawer(): void {
    if (drawerIsOpen()) click(byId('dClose'));
  }

  private openPanel(panel: string, tab: TabId): void {
    this.drawerTab = tab;
    document.body.classList.add('tabpage');
    document.body.classList.remove('tabmenu');
    if (!drawerIsOpen()) click(byId('menuBtn'));
    window.setTimeout(() => {
      if (inPanel()) click(byId('dBack'));
      window.setTimeout(() => {
        click(document.querySelector('.tab[data-panel="' + panel + '"]'));
        this.drawerTab = tab;
        this.sync();
      }, 30);
    }, 30);
  }

  go(tab: TabId): void {
    if (tab === 'add') {
      if (drawerIsOpen()) this.closeDrawer();
      this.drawerTab = null;
      if (modeOf() === 'read') click(byId('addBtn'));
      else click(byId('dhNew'));
      return;
    }
    if (tab === 'library' || tab === 'write') {
      this.drawerTab = null;
      this.closeDrawer();
      if (tab === 'library') {
        click(document.querySelector('[data-mode-btn="read"]'));
      } else {
        const ui = (window as unknown as { clandestineUI?: ClandestineUI }).clandestineUI;
        if (ui) ui.writeHome();
        else click(document.querySelector('[data-mode-btn="write"]'));
      }
      this.sync();
      return;
    }
    if (tab === 'lexicon') {
      this.openPanel('lex', 'lexicon');
      return;
    }
    if (tab === 'me') {
      this.openPanel('account', 'me');
      return;
    }
    /* menu */
    if (drawerIsOpen() && this.drawerTab === 'more' && !inPanel()) {
      this.drawerTab = null;
      this.closeDrawer();
      return;
    }
    this.drawerTab = 'more';
    document.body.classList.add('tabpage', 'tabmenu');
    if (!drawerIsOpen()) click(byId('menuBtn'));
    else if (inPanel()) click(byId('dBack'));
    this.sync();
  }

  private sync(): void {
    const open = drawerIsOpen();
    if (!open) this.drawerTab = null;
    if (!document.body.classList.contains('tabpage')) document.body.classList.add('tabpage');
    const mp = open ? this.drawerTab !== 'lexicon' && this.drawerTab !== 'me' : document.body.classList.contains('tabmenu');
    if (document.body.classList.contains('tabmenu') !== mp) document.body.classList.toggle('tabmenu', mp);
    const current: TabId = open ? this.drawerTab || 'more' : modeOf() === 'read' ? 'library' : 'write';
    this.buttons.forEach((b, id) => {
      if (id === current) {
        if (b.getAttribute('aria-current') !== 'page') b.setAttribute('aria-current', 'page');
      } else if (b.hasAttribute('aria-current')) {
        b.removeAttribute('aria-current');
      }
    });
  }
}

function start(): void {
  if (document.body.classList.contains('has-tabbar')) return;
  new Shell().mount();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
