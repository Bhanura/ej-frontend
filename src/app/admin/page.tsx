'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { getUser, apiGet, apiPut } from '@/lib/api';

type AdminView = 'overview' | 'users' | 'activity' | 'languages';

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState<AdminView>('overview');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [langStats, setLangStats] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [userActivity, setUserActivity] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const stored = getUser();
    if (!stored) { router.push('/auth/login'); return; }
    if (stored.role !== 'admin') { router.push('/dashboard'); return; }
    setUser(stored);
    loadStats();
    loadUsers();
  }, [router]);

  useEffect(() => {
    if (view === 'overview') loadStats();
    if (view === 'users') loadUsers(page, search);
    if (view === 'activity') loadActivity();
    if (view === 'languages') loadLanguages();
  }, [view, page]);

  const loadStats = async () => {
    try { const data = await apiGet('/api/admin/stats'); setStats(data); } catch {}
  };

  const loadUsers = async (p = 1, q = '') => {
    setLoading(true);
    try {
      const data = await apiGet(`/api/admin/users?page=${p}&limit=15${q ? `&search=${encodeURIComponent(q)}` : ''}`);
      setUsers(data.users || []); setTotal(data.total || 0); setTotalPages(data.pages || 1);
    } catch {} finally { setLoading(false); }
  };

  const loadActivity = async () => {
    setLoading(true);
    try { const data = await apiGet('/api/admin/activity?limit=50'); setActivities(data.logs || []); }
    catch {} finally { setLoading(false); }
  };

  const loadLanguages = async () => {
    setLoading(true);
    try { const data = await apiGet('/api/admin/languages'); setLangStats(data.language_pairs || []); }
    catch {} finally { setLoading(false); }
  };

  const viewUserActivity = async (u: any) => {
    setSelectedUser(u);
    try { const data = await apiGet(`/api/admin/users/${u._id}/activity`); setUserActivity(data.activities || []); }
    catch {}
  };

  const toggleRole = async (u: any) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    try {
      await apiPut(`/api/admin/users/${u._id}/role`, newRole);
      setUsers(prev => prev.map(x => x._id === u._id ? { ...x, role: newRole } : x));
    } catch {}
  };

  if (!user) return null;

  const NAV_ITEMS: { key: AdminView; icon: string; label: string }[] = [
    { key: 'overview', icon: '📊', label: 'Overview' },
    { key: 'users', icon: '👥', label: 'Users' },
    { key: 'activity', icon: '📋', label: 'Activity Log' },
    { key: 'languages', icon: '🌍', label: 'Language Stats' },
  ];

  return (
    <div className="app-layout">
      <Sidebar isAdmin />
      <main className="main-content">
        <div className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 className="page-title">🛡️ Admin Panel</h1>
              <p className="page-subtitle">Monitor all user activities and system health</p>
            </div>
            <span className="badge badge-violet">Admin Access</span>
          </div>
        </div>

        {/* Sub-nav */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem', border: '1px solid var(--color-border)' }}>
          {NAV_ITEMS.map(item => (
            <button key={item.key}
              className={`btn ${view === item.key ? 'btn-primary' : 'btn-ghost'} btn-sm`}
              style={{ gap: '0.4rem' }}
              onClick={() => setView(item.key)}>
              {item.icon} {item.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {view === 'overview' && stats && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="grid-4">
              {[
                { label: 'Total Users', value: stats.total_users, icon: '👥', color: 'var(--color-teal-400)' },
                { label: 'Active Today', value: stats.active_users_today, icon: '🟢', color: 'var(--color-emerald-400)' },
                { label: 'Total Sessions', value: stats.total_sessions, icon: '💬', color: 'var(--color-violet-400)' },
                { label: 'Sessions Today', value: stats.sessions_today, icon: '📅', color: 'var(--color-amber-400)' },
              ].map((s, i) => (
                <div key={i} className="stat-card">
                  <span style={{ fontSize: '1.5rem' }}>{s.icon}</span>
                  <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="grid-2">
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>Agent Usage Breakdown</h3>
                {Object.entries(stats.agent_usage_breakdown || {}).length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No agent interactions yet.</p>
                ) : (
                  Object.entries(stats.agent_usage_breakdown).map(([agent, count]: any) => (
                    <div key={agent} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border)' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                        {agent.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase())}
                      </span>
                      <span className="badge badge-teal">{count} calls</span>
                    </div>
                  ))
                )}
              </div>

              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ marginBottom: '1.25rem', fontSize: '1.1rem' }}>System Info</h3>
                {[
                  { label: 'Most Popular Target Language', value: stats.most_popular_target_language },
                  { label: 'Avg Session Duration', value: `${stats.avg_session_duration_minutes}m` },
                  { label: 'AI Mode', value: 'Mock (Placeholder)' },
                  { label: 'Error Correction Policy', value: 'NONE (Krashen §5.3)' },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                    <span style={{ color: 'var(--color-text-muted)' }}>{row.label}</span>
                    <span style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {view === 'users' && (
          <div>
            {selectedUser ? (
              <div>
                <button className="btn btn-ghost btn-sm" onClick={() => setSelectedUser(null)} style={{ marginBottom: '1.25rem' }}>
                  ← Back to Users
                </button>
                <div className="glass-card" style={{ padding: '1.75rem', marginBottom: '1.25rem' }}>
                  <h3 style={{ marginBottom: '1rem' }}>{selectedUser.name}</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', fontSize: '0.875rem' }}>
                    {[
                      { label: 'Email', value: selectedUser.email },
                      { label: 'Role', value: selectedUser.role },
                      { label: 'Native Language', value: selectedUser.native_language },
                      { label: 'Target Language', value: selectedUser.target_language },
                      { label: 'Level', value: selectedUser.i_level },
                      { label: 'Sessions', value: selectedUser.total_sessions },
                      { label: 'Joined', value: new Date(selectedUser.created_at).toLocaleDateString() },
                      { label: 'Last Active', value: new Date(selectedUser.last_active).toLocaleDateString() },
                    ].map((f, i) => (
                      <div key={i}>
                        <div style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem', marginBottom: '2px' }}>{f.label}</div>
                        <div style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>{f.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Activity Timeline</h3>
                <div className="glass-card" style={{ padding: '1.25rem' }}>
                  {userActivity.length === 0 ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No activity logged yet.</p>
                  ) : (
                    userActivity.map((act, i) => (
                      <div key={i} style={{ display: 'flex', gap: '1rem', padding: '0.875rem 0', borderBottom: i < userActivity.length - 1 ? '1px solid var(--color-border)' : 'none', alignItems: 'flex-start' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--color-teal-500)', flexShrink: 0, marginTop: '4px' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span className="badge badge-teal" style={{ fontSize: '0.7rem' }}>{act.event_type}</span>
                            <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                              {new Date(act.timestamp).toLocaleString()}
                            </span>
                          </div>
                          {act.event_data?.agent && <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>Agent: {act.event_data.agent}</div>}
                          {act.event_data?.user_input && <div style={{ fontSize: '0.82rem', color: 'var(--color-text-secondary)', marginTop: '0.25rem' }}>"{act.event_data.user_input}"</div>}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', alignItems: 'center' }}>
                  <input className="form-input" style={{ maxWidth: '320px' }}
                    placeholder="Search by name or email..."
                    value={search} onChange={e => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && loadUsers(1, search)} />
                  <button className="btn btn-primary btn-sm" onClick={() => loadUsers(1, search)}>Search</button>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
                    {total} user{total !== 1 ? 's' : ''} total
                  </span>
                </div>

                <div className="glass-card" style={{ overflow: 'hidden' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th><th>Email</th><th>Native</th><th>Target</th>
                        <th>Level</th><th>Role</th><th>Sessions</th><th>Last Active</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2rem' }}>
                          <div className="loading-dots" style={{ justifyContent: 'center' }}>
                            <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
                          </div>
                        </td></tr>
                      ) : users.map(u => (
                        <tr key={u._id}>
                          <td style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>{u.name}</td>
                          <td>{u.email}</td>
                          <td><span className="badge badge-violet">{u.native_language}</span></td>
                          <td><span className="badge badge-teal">{u.target_language}</span></td>
                          <td><span className="badge badge-amber">{u.i_level}</span></td>
                          <td><span className={`badge badge-${u.role === 'admin' ? 'rose' : 'emerald'}`}>{u.role}</span></td>
                          <td>{u.total_sessions}</td>
                          <td style={{ fontSize: '0.8rem' }}>{new Date(u.last_active).toLocaleDateString()}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                              <button className="btn btn-ghost btn-sm" onClick={() => viewUserActivity(u)} style={{ fontSize: '0.75rem' }}>Activity</button>
                              <button className="btn btn-ghost btn-sm" onClick={() => toggleRole(u)} style={{ fontSize: '0.75rem' }}>
                                {u.role === 'admin' ? 'Demote' : 'Promote'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
                    <span style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Page {page} of {totalPages}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ACTIVITY */}
        {view === 'activity' && (
          <div>
            <div className="glass-card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Time</th><th>User</th><th>Event</th><th>Native → Target</th><th>Details</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} style={{ textAlign: 'center', padding: '2rem' }}>
                      <div className="loading-dots" style={{ justifyContent: 'center' }}>
                        <div className="loading-dot"/><div className="loading-dot"/><div className="loading-dot"/>
                      </div>
                    </td></tr>
                  ) : activities.map((act, i) => (
                    <tr key={i}>
                      <td style={{ fontSize: '0.8rem' }}>{new Date(act.timestamp).toLocaleString()}</td>
                      <td style={{ color: 'var(--color-text-primary)', fontWeight: 500 }}>{act.user_name}</td>
                      <td><span className="badge badge-teal" style={{ fontSize: '0.7rem' }}>{act.event_type}</span></td>
                      <td><span style={{ fontSize: '0.82rem' }}>{act.native_language} → {act.target_language}</span></td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                        {act.event_data?.agent && `Agent: ${act.event_data.agent}`}
                        {act.event_data?.user_input && ` | "${act.event_data.user_input.slice(0, 40)}${act.event_data.user_input.length > 40 ? '...' : ''}"`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LANGUAGES */}
        {view === 'languages' && (
          <div>
            <div className="glass-card" style={{ overflow: 'hidden' }}>
              <table className="data-table">
                <thead>
                  <tr><th>Native Language</th><th>Target Language</th><th>Users</th></tr>
                </thead>
                <tbody>
                  {langStats.map((pair, i) => (
                    <tr key={i}>
                      <td><span className="badge badge-violet">{pair.native}</span></td>
                      <td><span className="badge badge-teal">{pair.target}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <span style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{pair.count}</span>
                          <div className="progress-bar" style={{ width: '120px' }}>
                            <div className="progress-fill" style={{ width: `${Math.min((pair.count / (langStats[0]?.count || 1)) * 100, 100)}%` }} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {langStats.length === 0 && (
                    <tr><td colSpan={3} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: '2rem' }}>No language data yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
