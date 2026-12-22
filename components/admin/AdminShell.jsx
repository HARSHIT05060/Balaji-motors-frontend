'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BookOpen,
  CalendarCheck,
  ExternalLink,
  FileText,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquareQuote,
  Navigation,
  Package,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import BrandLogo from '@/components/BrandLogo';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ label: 'Dashboard', href: '/admin', icon: LayoutDashboard }]
  },
  {
    label: 'Website Content',
    items: [
      { label: 'Homepage Sections', href: '/admin/homepage-sections', icon: LayoutGrid },
      { label: 'Banners', href: '/admin/banners', icon: Layers },
      { label: 'Features', href: '/admin/features', icon: Sparkles },
      { label: 'Testimonials', href: '/admin/testimonials', icon: MessageSquareQuote },
      { label: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
      { label: 'FAQs', href: '/admin/faqs', icon: HelpCircle }
    ]
  },
  {
    label: 'Catalog',
    items: [
      { label: 'All Products', href: '/admin/products', icon: Package },
      { label: 'Categories', href: '/admin/categories', icon: FolderTree },
      { label: 'Brands', href: '/admin/brands', icon: Tag },
      { label: 'Colour Variants', href: '/admin/variants', icon: Palette }
    ]
  },
  {
    label: 'Leads & Bookings',
    items: [
      { label: 'Enquiries', href: '/admin/enquiries', icon: Inbox },
      { label: 'Test Ride Bookings', href: '/admin/bookings', icon: CalendarCheck }
    ]
  },
  {
    label: 'CMS & Publishing',
    items: [
      { label: 'Blogs', href: '/admin/blogs', icon: BookOpen },
      { label: 'Website Pages', href: '/admin/pages', icon: FileText },
      { label: 'Navigation Menus', href: '/admin/navigation', icon: Navigation },
      { label: 'Media Library', href: '/admin/media', icon: ImageIcon }
    ]
  },
  {
    label: 'System',
    items: [
      { label: 'SEO Management', href: '/admin/seo', icon: Search },
      { label: 'Website Settings', href: '/admin/settings', icon: Settings },
      { label: 'Admin Users', href: '/admin/users', icon: ShieldCheck },
      { label: 'Activity Logs', href: '/admin/activity-logs', icon: Activity }
    ]
  }
];

export default function AdminShell({ title, subtitle, actions, children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/admin/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#0B2924] text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#C7F000] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm text-white/70">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B2924] text-white">
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <BrandLogo href="/admin" businessName="Balaji EV" variant="light" />
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="px-3 text-[10px] font-label font-bold uppercase tracking-[0.18em] text-white/40 mb-2">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition ${
                      active
                        ? 'bg-[#C7F000] text-[#0B2924] font-semibold'
                        : 'text-white/75 hover:text-white hover:bg-white/8'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3 bg-[#071C18]">
        <div className="px-2">
          <div className="text-sm font-semibold truncate">{user.name}</div>
          <div className="text-[11px] text-[#C7F000] uppercase tracking-wider">{String(user.role).replace('_', ' ')}</div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/" target="_blank" className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-medium transition">
            Live Site <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/35 text-red-100 text-xs font-medium transition"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2E9] text-[#151A19] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30 border-r border-black/10">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div className="flex-1 bg-black/55" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-[#0B2924]/10 px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl bg-[#0B2924]/10 flex items-center justify-center text-[#0B2924]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif-display text-xl sm:text-2xl font-medium text-[#0B2924] truncate">{title}</h1>
              {subtitle && <p className="text-xs text-[#5C6661] truncate">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
