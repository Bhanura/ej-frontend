'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_SECTIONS = [
  {
    label: 'Acquisition',
    items: [
      { href: '/dashboard', icon: '🏠', label: 'Dashboard' },
      { href: '/acquire', icon: '📖', label: 'Acquire (Input)' },
      { href: '/acquire/conversation', icon: '💬', label: 'Conversation' },
      { href: '/acquire/silent', icon: '🤫', label: 'Silent Period' },
    ]
  },
  {
    label: 'Tools',
    items: [
      { href: '/coach', icon: '🗺️', label: 'Coach' },
      { href: '/language-lab', icon: '🔬', label: 'Language Lab' },
    ]
  },
  {
    label: 'Account',
    items: [
      { href: '/profile', icon: '👤', label: 'My Profile' },
    ]
  }
];

interface SidebarProps {
  isAdmin?: boolean;
}

export default function Sidebar({ isAdmin }: SidebarProps) {
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.removeItem('ej_token');
    localStorage.removeItem('ej_user');
    window.location.href = '/auth/login';
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">EJ</div>
        <div className="logo-text">
          <span className="logo-brand">English With Jothi</span>
          <span className="logo-tagline">Acquisition Platform</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {NAV_SECTIONS.map(section => (
          <div key={section.label}>
            <div className="nav-section-label">{section.label}</div>
            {section.items.map(item => (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${pathname === item.href ? 'active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </div>
        ))}

        {isAdmin && (
          <div>
            <div className="nav-section-label">Admin</div>
            <Link href="/admin" className={`nav-item ${pathname.startsWith('/admin') ? 'active' : ''}`}>
              <span className="nav-icon">🛡️</span>
              Admin Panel
            </Link>
          </div>
        )}
      </nav>

      <button className="nav-item" onClick={handleLogout} style={{ marginTop: 'auto' }}>
        <span className="nav-icon">🚪</span>
        Sign Out
      </button>
    </aside>
  );
}
