import {
  LayoutDashboard,
  Sparkles,
  FolderKanban,
  Heart,
  Clock,
  Settings,
  Menu,
  X,
  Plus,
} from 'lucide-react';
import type { NavSection } from '../types/inspira';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  collectionCount: number;
  favoritesCount: number;
  historyCount: number;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: (open: boolean) => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'create', label: 'Buat Poster', icon: Sparkles },
  { id: 'collection', label: 'Koleksi Saya', icon: FolderKanban },
  { id: 'favorites', label: 'Favorit', icon: Heart },
  { id: 'history', label: 'Riwayat Generasi', icon: Clock },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
];

export function Sidebar({
  activeSection,
  onNavigate,
  collectionCount,
  favoritesCount,
  historyCount,
  mobileMenuOpen,
  onToggleMobileMenu,
}: SidebarProps) {
  const getCount = (id: NavSection): number | null => {
    if (id === 'collection' && collectionCount > 0) return collectionCount;
    if (id === 'favorites' && favoritesCount > 0) return favoritesCount;
    if (id === 'history' && historyCount > 0) return historyCount;
    return null;
  };

  const handleSelect = (section: NavSection) => {
    onNavigate(section);
    onToggleMobileMenu(false);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-[#0B162C] text-white">
      {/* Brand Wordmark */}
      <div className="px-6 pt-7 pb-6 border-b border-white/10">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B43] rounded"
        >
          <span className="block font-editorial text-2xl font-semibold tracking-[0.08em] text-white whitespace-nowrap">
            INSPIRA <span className="text-[#D8B464]">AI</span>
          </span>
          <span className="block mt-1 text-[11px] text-slate-300/80 tracking-wide">
            Bangun Karakter, Wujudkan Impian.
          </span>
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Navigasi Utama" className="flex-1 px-3 py-5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const count = getCount(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-white/10 text-[#F5DC9B]'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#D8B464]' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span className="font-mono text-xs tabular-nums text-slate-400 ml-2">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Studio Action & Privacy Reminder */}
      <div className="p-4 border-t border-white/10 space-y-3">
        <button
          type="button"
          onClick={() => handleSelect('create')}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C59B43] hover:bg-[#D4AD56] text-[#070F20] font-semibold text-sm transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Buat Poster Baru</span>
        </button>
        <p className="text-[11px] leading-relaxed text-slate-400 px-1">
          Penyimpanan lokal di peramban. Foto pribadi hanya diproses untuk pembuatan poster Anda.
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 border-r border-[#0B162C]">
        {navContent}
      </aside>

      {/* Mobile Compact Top Header (<= 15% mobile height) */}
      <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#0B162C] text-white px-4 flex items-center justify-between gap-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => onToggleMobileMenu(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-expanded={mobileMenuOpen}
          className="p-2 -ml-1 rounded-lg text-slate-200 hover:bg-white/10 min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="font-editorial text-xl font-semibold tracking-[0.08em] text-white whitespace-nowrap shrink-0"
        >
          INSPIRA <span className="text-[#D8B464]">AI</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('create')}
          className="px-3 py-1.5 rounded-lg bg-[#C59B43] text-[#070F20] text-xs font-semibold whitespace-nowrap shrink-0 min-h-[36px]"
        >
          Buat Poster
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-[#070F20]/70 backdrop-blur-xs"
            onClick={() => onToggleMobileMenu(false)}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-50">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
