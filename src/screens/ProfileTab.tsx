import { C, CURRENT_USER, BLOCS, ACCOLADE_ICONS } from '../data';

const Av = ({ src, size = 40, ring }: { src: string; size?: number; ring?: string }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: ring ? `3px solid ${ring}` : 'none', padding: ring ? 2 : 0, margin: '0 auto' }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Bdg = ({ label }: { label: string }) => { const n = label.replace(/\(.*/, ''); return <span style={{ background: C.ad, color: C.ac, borderRadius: 12, padding: '3px 10px', fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3, margin: 2 }}>{ACCOLADE_ICONS[n] || '🏅'} {label}</span>; };
const Cd = ({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) => <div style={{ background: C.cd, borderRadius: 14, margin: '0 16px 10px', ...style }}>{children}</div>;
const SB = ({ value, label, color }: { value: string | number; label: string; color?: string }) => <div style={{ textAlign: 'center', flex: 1 }}><div style={{ fontSize: 22, fontWeight: 700, color: color || C.ac }}>{value}</div><div style={{ fontSize: 10, color: C.ts, marginTop: 2 }}>{label}</div></div>;

interface ProfileTabProps { onLogout?: () => void; }

export default function ProfileTab({ onLogout }: ProfileTabProps) {
  const u = CURRENT_USER;
  return (
    <div style={{ flex: 1, overflowY: 'auto', background: C.bg, color: C.tx }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>Profile</div><span style={{ fontSize: 20, cursor: 'pointer' }}>⚙️</span>
      </div>
      <div style={{ padding: '24px 16px 16px', textAlign: 'center' }}>
        <Av src={u.photo} size={90} ring={C.ac} />
        <div style={{ fontSize: 20, fontWeight: 700, marginTop: 10 }}>{u.name}</div>
        <div style={{ fontSize: 12, color: C.ts, marginTop: 2 }}>{u.gender} · {u.age} · {u.city}</div>
        <div style={{ fontSize: 12, color: C.td, marginTop: 8, lineHeight: 1.4, padding: '0 20px' }}>{u.bio}</div>
      </div>
      <Cd style={{ padding: 14 }}><div style={{ display: 'flex' }}><SB value={u.eventsAttended} label="Events" /><SB value={u.blocsCount} label="Blocs" /><SB value={u.noShows} label="No Shows" /><SB value={u.trophyCount} label="🏆" color={C.yl} /></div></Cd>
      <Cd style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Interests</div>
        {u.interests.map(i => (
          <div key={i.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: `1px solid ${C.bd}` }}>
            <span style={{ fontSize: 13 }}>{i.icon} {i.name}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', gap: 3 }}>{[1, 2, 3, 4, 5].map(n => <div key={n} style={{ width: 8, height: 8, borderRadius: '50%', background: n <= i.level ? C.ac : C.bd }} />)}</div>
              <span style={{ fontSize: 11, color: C.td, minWidth: 55, textAlign: 'right' }}>{i.eventsPlayed} events</span>
            </div>
          </div>
        ))}
      </Cd>
      <Cd style={{ padding: 14 }}><div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Accolades</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{u.accolades.map(a => <Bdg key={a} label={a} />)}</div></Cd>
      <Cd style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 10 }}>Trophies</div>
        <div style={{ display: 'flex', gap: 12 }}>
          {u.trophies.map((t, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: C.yl + '20', border: `1px solid ${C.yl}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26 }}>🏆</div>
              <div style={{ fontSize: 10, color: C.yl, marginTop: 4, fontWeight: 600 }}>{t.name}</div>
              <div style={{ fontSize: 8, color: C.td }}>{t.event}</div><div style={{ fontSize: 8, color: C.td }}>by {t.awardedBy}</div>
            </div>
          ))}
        </div>
      </Cd>
      <Cd style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>My Blocs</div>
        {BLOCS.map(b => (
          <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: C.sf, borderRadius: 12, marginBottom: 6 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}><img src={b.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 12, fontWeight: 600 }}>{b.name}</span>{b.isOwner && <span style={{ padding: '2px 6px', borderRadius: 6, fontSize: 9, fontWeight: 600, background: C.yl + '30', color: C.yl }}>👑 Owner</span>}</div>
              <div style={{ fontSize: 10, color: C.ts, marginTop: 2 }}>{b.memberCount} members · {b.type}</div>
            </div>
          </div>
        ))}
      </Cd>
      {u.freeAgency && <Cd style={{ padding: 14 }}>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Free Agency Status</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: C.ac + '10', borderRadius: 12, border: `1px solid ${C.ac}30` }}>
          <span style={{ fontSize: 20 }}>{u.freeAgency.icon}</span>
          <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{u.freeAgency.interest}</div><div style={{ fontSize: 10, color: C.ac }}>Listed on {u.freeAgency.blocsListed} Blocs</div><div style={{ fontSize: 10, color: C.ts, marginTop: 2 }}>{u.freeAgency.mission}</div></div>
          <button style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 16, padding: '6px 12px', fontSize: 11, fontWeight: 600, color: C.tx, cursor: 'pointer', fontFamily: 'inherit' }}>Edit</button>
        </div>
      </Cd>}
      {onLogout && <div style={{ padding: '8px 16px 24px' }}><button onClick={onLogout} style={{ width: '100%', padding: 14, background: 'transparent', border: `1px solid ${C.bd}`, borderRadius: 14, color: C.ts, fontSize: 14, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit' }}>Sign Out</button></div>}
      <div style={{ height: 16 }} />
    </div>
  );
}
