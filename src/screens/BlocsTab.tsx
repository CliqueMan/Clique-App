import { useState } from 'react';
import { C, INTEREST_ICONS, ACCOLADE_ICONS, BLOCS, DISCOVER_BLOCS } from '../data';
import type { Bloc, DiscoverBloc, FreeAgent } from '../data';

const Av = ({ src, size = 40, ring }: { src: string; size?: number; ring?: string }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: ring ? `2.5px solid ${ring}` : 'none', padding: ring ? 2 : 0 }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Bdg = ({ label }: { label: string }) => { const n = label.replace(/\(.*/, ''); return <span style={{ background: C.ad, color: C.ac, borderRadius: 12, padding: '3px 10px', fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3, margin: 2 }}>{ACCOLADE_ICONS[n] || '🏅'} {label}</span>; };

function BlocCard({ bloc, onTap }: { bloc: Bloc; onTap: () => void }) {
  return (
    <div onClick={onTap} style={{ marginBottom: 12, borderRadius: 16, overflow: 'hidden', background: C.cd, cursor: 'pointer' }}>
      <div style={{ height: 80, position: 'relative' }}>
        <img src={bloc.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 20%,rgba(17,17,19,0.8))' }} />
        {bloc.isOwner && <div style={{ position: 'absolute', top: 8, right: 8, background: C.yl + '30', border: `1px solid ${C.yl}50`, borderRadius: 8, padding: '2px 8px', fontSize: 9, fontWeight: 600, color: C.yl }}>👑 Owner</div>}
        <div style={{ position: 'absolute', bottom: 8, left: 12, fontSize: 15, fontWeight: 700 }}>{bloc.icon} {bloc.name}</div>
      </div>
      <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 11, color: C.ts }}>{bloc.memberCount} members · {bloc.type} · {bloc.city}</div>
        <div style={{ fontSize: 11, color: C.ac, fontWeight: 600 }}>{bloc.events.length} events →</div>
      </div>
    </div>
  );
}

function BlocDetail({ bloc, onBack }: { bloc: Bloc; onBack: () => void }) {
  const [tab, setTab] = useState<'events' | 'members' | 'agents' | 'settings'>('events');
  return (
    <div style={{ flex: 1, overflowY: 'auto', background: C.bg }}>
      <div style={{ height: 160, position: 'relative' }}>
        <img src={bloc.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 30%,rgba(17,17,19,0.95))' }} />
        <button onClick={onBack} style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.tx, fontSize: 18 }}>‹</button>
        <div style={{ position: 'absolute', bottom: 14, left: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{bloc.icon} {bloc.name}</div>
          <div style={{ fontSize: 11, color: C.ts }}>{bloc.memberCount} members · {bloc.type} · {bloc.city}</div>
        </div>
      </div>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Av src={bloc.ownerPhoto} size={28} ring={C.yl} />
          <span style={{ fontSize: 12, color: C.ts }}>Owner: <span style={{ color: C.ac, fontWeight: 600 }}>{bloc.ownerName}</span></span>
        </div>
        <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.4 }}>{bloc.description}</div>
        <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
          {bloc.nations.map(n => <span key={n} style={{ padding: '3px 10px', borderRadius: 12, background: C.sf, border: `1px solid ${C.bd}`, fontSize: 10, color: C.ts }}>{INTEREST_ICONS[n] || ''} {n}</span>)}
        </div>
      </div>
      <div style={{ display: 'flex', borderBottom: `1px solid ${C.bd}`, background: C.sf }}>
        {(['events', 'members', 'agents', 'settings'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: '10px 0', border: 'none', background: 'transparent', cursor: 'pointer', color: tab === t ? C.ac : C.td, fontSize: 11, fontWeight: 600, borderBottom: tab === t ? `2px solid ${C.ac}` : '2px solid transparent', fontFamily: 'inherit', textTransform: 'capitalize' }}>{t === 'agents' ? 'Free Agents' : t}</button>
        ))}
      </div>
      <div style={{ padding: '12px 16px 24px' }}>
        {tab === 'events' && bloc.events.map((ev, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, padding: 12, background: C.cd, borderRadius: 14, marginBottom: 10, alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 12, overflow: 'hidden', flexShrink: 0 }}><img src={ev.heroImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{INTEREST_ICONS[ev.interest] || ''} {ev.title}</div>
              <div style={{ fontSize: 10, color: C.ts, marginTop: 2 }}>📅 {ev.dateLabel} · {ev.filledSpots}/{ev.totalSpots} spots</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}><Av src={ev.plannerPhoto} size={18} /><span style={{ fontSize: 10, color: C.td }}>{ev.plannerName}</span></div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: ev.filledSpots >= ev.totalSpots ? C.ac : C.tx }}>{ev.filledSpots}/{ev.totalSpots}</div>
          </div>
        ))}
        {tab === 'members' && <>
          {bloc.pendingRequests.length > 0 && <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: C.or, marginBottom: 8 }}>Pending ({bloc.pendingRequests.length})</div>
            {bloc.pendingRequests.map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 10, background: C.or + '10', border: `1px solid ${C.or}30`, borderRadius: 12, marginBottom: 8 }}>
                <Av src={r.photo} size={36} />
                <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{r.name}</div><div style={{ fontSize: 10, color: C.ts }}>{r.message}</div></div>
                <button style={{ background: C.ac, color: '#000', border: 'none', borderRadius: 12, padding: '5px 12px', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Accept</button>
              </div>
            ))}
          </div>}
          {bloc.leaderboard.length > 0 && <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Leaderboard</div>
            {bloc.leaderboard.map((l, i) => (
              <div key={l.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: i === 0 ? C.yl + '10' : C.sf, borderRadius: 10, marginBottom: 6, border: i === 0 ? `1px solid ${C.yl}30` : 'none' }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: i === 0 ? C.yl : C.td, width: 20 }}>#{i + 1}</span>
                <Av src={l.photo} size={32} />
                <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{l.name}</div><div style={{ fontSize: 10, color: C.ts }}>{l.eventsAttended} events · {l.freeAgentsRecruited} FAs</div></div>
              </div>
            ))}
          </div>}
          <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Members ({bloc.members.length || bloc.memberCount})</div>
          {bloc.members.length > 0 ? bloc.members.map(m => (
            <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: `1px solid ${C.bd}` }}>
              <Av src={m.photo} size={36} ring={m.status === 'warning' ? C.or : undefined} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 12, fontWeight: 500 }}>{m.name}</span>{m.role !== 'Member' && <span style={{ fontSize: 9, padding: '1px 6px', borderRadius: 6, background: m.role === 'Owner' ? C.yl + '20' : C.ac + '20', color: m.role === 'Owner' ? C.yl : C.ac, fontWeight: 600 }}>{m.role}</span>}</div>
                <div style={{ fontSize: 10, color: C.ts }}>{m.eventsAttended} events · Joined {m.joined}{m.noShows > 0 && <span style={{ color: C.or }}> · {m.noShows} NS</span>}</div>
              </div>
            </div>
          )) : <div style={{ fontSize: 11, color: C.td, padding: 20, textAlign: 'center' }}>Member list available to Bloc members</div>}
        </>}
        {tab === 'agents' && (bloc.freeAgents.length > 0 ? bloc.freeAgents.map((fa: FreeAgent) => (
          <div key={fa.id} style={{ padding: 12, background: C.cd, borderRadius: 14, marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Av src={fa.photo} size={44} ring={C.yl} />
              <div style={{ flex: 1 }}><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 13, fontWeight: 600 }}>{fa.name}</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 6, background: C.yl + '20', color: C.yl, fontWeight: 600 }}>{fa.skillLevel}</span></div><div style={{ fontSize: 11, color: C.ts }}>{fa.age} · {fa.gender} · {INTEREST_ICONS[fa.interest]} {fa.interest}</div></div>
            </div>
            <div style={{ fontSize: 11, color: C.ts, marginBottom: 6 }}>{fa.mission}</div>
            <div>{fa.accolades.slice(0, 3).map(a => <Bdg key={a} label={a} />)}</div>
          </div>
        )) : <div style={{ textAlign: 'center', padding: 30, color: C.td }}>No free agents</div>)}
        {tab === 'settings' && <>
          {Object.entries(bloc.settings).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: `1px solid ${C.bd}` }}>
              <span style={{ fontSize: 13, textTransform: 'capitalize' }}>{k}</span>
              <span style={{ fontSize: 12, color: C.ac, fontWeight: 500 }}>{typeof v === 'boolean' ? (v ? 'On' : 'Off') : v}</span>
            </div>
          ))}
          <div style={{ marginTop: 16, padding: '10px 12px', background: C.sf, borderRadius: 12, textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: C.td, marginBottom: 4 }}>Bloc Code</div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 3, color: C.ac }}>{bloc.qrCode}</div>
          </div>
        </>}
      </div>
    </div>
  );
}

function DiscBlocCard({ bloc }: { bloc: DiscoverBloc }) {
  return (
    <div style={{ marginBottom: 12, borderRadius: 14, overflow: 'hidden', background: C.cd }}>
      <div style={{ height: 60, position: 'relative' }}>
        <img src={bloc.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent,rgba(17,17,19,0.8))' }} />
        <div style={{ position: 'absolute', bottom: 6, left: 10, fontSize: 13, fontWeight: 700 }}>{bloc.icon} {bloc.name}</div>
      </div>
      <div style={{ padding: '8px 12px 10px' }}>
        <div style={{ fontSize: 10, color: C.ts, marginBottom: 6 }}>{bloc.memberCount} members · {bloc.type} · {bloc.city}</div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {bloc.nations.map(n => <span key={n} style={{ padding: '2px 8px', borderRadius: 10, background: C.sf, fontSize: 9, color: C.ts, border: `1px solid ${C.bd}` }}>{INTEREST_ICONS[n]} {n}</span>)}
        </div>
        <button style={{ marginTop: 8, width: '100%', padding: 7, background: C.ac, color: '#000', border: 'none', borderRadius: 10, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Join Bloc</button>
      </div>
    </div>
  );
}

export default function BlocsTab() {
  const [sel, setSel] = useState<Bloc | null>(null);
  if (sel) return <BlocDetail bloc={sel} onBack={() => setSel(null)} />;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}>
        <div><div style={{ fontSize: 17, fontWeight: 700 }}>Blocs</div><div style={{ fontSize: 11, color: C.ts }}>Your communities</div></div>
        <button style={{ width: 32, height: 32, borderRadius: '50%', background: C.ac, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#000', fontWeight: 700 }}>+</button>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px 24px' }}>
        <div style={{ fontSize: 12, color: C.ts, marginBottom: 10, fontWeight: 600 }}>Your Blocs</div>
        {BLOCS.map(b => <BlocCard key={b.id} bloc={b} onTap={() => setSel(b)} />)}
        <div style={{ fontSize: 12, color: C.ts, marginTop: 20, marginBottom: 10, fontWeight: 600 }}>Discover Blocs</div>
        {DISCOVER_BLOCS.map(b => <DiscBlocCard key={b.name} bloc={b} />)}
      </div>
    </div>
  );
}
