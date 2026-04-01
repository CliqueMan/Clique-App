import { useState, useRef } from 'react';
import { C, INTEREST_ICONS, ACCOLADE_ICONS, INTEREST_HERO, EVENTS, PAST_EVENTS, STORIES, CURRENT_USER, BLOCS, FRIENDS, FREE_AGENTS } from '../data';
import type { CliqEvent, Story, Attendee } from '../data';

const SC: Record<string, string> = { attending: '#34d399', declined: '#ef4444', pending: '#5a5a64', waitlist: '#f97316' };
const Av = ({ src, size = 40, ring, style }: { src: string; size?: number; ring?: string; style?: React.CSSProperties }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: ring ? `2px solid ${ring}` : 'none', padding: ring ? 1 : 0, ...style }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Bdg = ({ label }: { label: string }) => { const n = label.replace(/\(.*/, ''); return <span style={{ background: C.ad, color: C.ac, borderRadius: 10, padding: '2px 8px', fontSize: 9, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 2, margin: 1 }}>{ACCOLADE_ICONS[n] || '🏅'} {label}</span>; };

function avSize(n: number) { if (n <= 4) return 72; if (n <= 6) return 58; if (n <= 8) return 50; if (n <= 10) return 44; if (n <= 14) return 38; if (n <= 20) return 32; return 26; }
function nmSize(n: number) { if (n <= 6) return 10; if (n <= 10) return 9; if (n <= 16) return 8; return 7; }
function cellW(n: number) { return avSize(n) + 10; }
function parseTimeLeft(tl: string) { if (tl === 'Completed') return { pct: 0, color: C.td }; const h = tl.match(/(\d+)h/); const d = tl.match(/(\d+)d/); const hrs = (d ? parseInt(d[1]) * 24 : 0) + (h ? parseInt(h[1]) : 0); const pct = Math.min(100, Math.max(5, (hrs / 168) * 100)); return { pct, color: pct > 50 ? C.ac : pct > 25 ? C.yl : C.or }; }

// ─── Story overlay ──────────────────────────────────────────────
const SE: Record<string, { ti: string; int: string; ms: string; dt: string; lo: string; sp: string; pl: string; ps: string; msg: string; faCount: number }> = {
  'i1': { ti: 'Beach Volleyball', int: 'Volleyball', ms: '6v6 at sand courts. All levels welcome!', dt: 'Tomorrow 3pm', lo: 'BSU Sand Courts', sp: '7/12', pl: 'Ron Mexico', ps: '5 events · Casual', msg: "Hey! We need two more for tomorrow. Saw you play at the BSU Rec tourney — you'd be a perfect fit. Come hang!", faCount: 3 },
  'i2': { ti: 'Spikeball #38', int: 'Spikeball', ms: 'Daily spikeball at the quad. Fast rounds!', dt: 'Today 1pm', lo: 'BSU Quad', sp: '2/4', pl: 'Norman B.', ps: '37 events · Competitive', msg: "Yo! We run spikeball every day at the quad. Looking for someone who can keep up — your profile says competitive. You in?", faCount: 0 },
  'i3': { ti: 'Tennis Doubles', int: 'Tennis', ms: 'Need a fourth for doubles. Casual vibes.', dt: 'Friday 4pm', lo: 'BSU Courts', sp: '3/4', pl: 'Kevin Power', ps: '6 events · Casual', msg: "Hey there! My doubles partner and I need a 4th this Friday. Nothing serious, just rallying and having fun. Interested?", faCount: 1 },
};

// Mock FA data for story slides
const STORY_FAS = FREE_AGENTS.map(fa => ({
  ...fa,
  mutualBlocs: Math.floor(Math.random() * 3) + 1,
  mutualContacts: Math.floor(Math.random() * 5) + 1,
}));
function FullscreenStory({ stories, startIndex, onClose }: { stories: Story[]; startIndex: number; onClose: () => void }) {
  const [si, setSi] = useState(startIndex); const [sub, setSub] = useState(0); const ref = useRef<HTMLDivElement>(null);
  const s = stories[si]; if (!s) { onClose(); return null; }
  const isB = s.type === 'bloc'; const bloc = isB ? BLOCS.find(b => b.name.startsWith(s.blocName || '')) : null; const bE = bloc?.events || [];
  const inviteSe = !isB ? SE[s.id] : null;
  const inviteHasFAs = inviteSe ? inviteSe.faCount > 0 : false;
  const tot = isB ? Math.max(bE.length, 1) : (inviteHasFAs ? 2 : 1);
  const nx = () => { if (sub < tot - 1) setSub(sub + 1); else if (si < stories.length - 1) { setSi(si + 1); setSub(0); } else onClose(); };
  const pv = () => { if (sub > 0) setSub(sub - 1); else if (si > 0) { setSi(si - 1); setSub(0); } };
  const tap = (e: React.MouseEvent) => { const r = ref.current?.getBoundingClientRect(); if (!r) return; e.clientX - r.left < r.width * 0.3 ? pv() : nx(); };
  const se = !isB ? SE[s.id] : null; const be = isB ? bE[sub] : null;
  const hero = isB ? (be ? INTEREST_HERO[be.interest] || '' : '') : (se ? INTEREST_HERO[se.int] || '' : '');
  const ic = isB ? (be ? INTEREST_ICONS[be.interest] || '🎯' : s.blocIcon || '') : INTEREST_ICONS[s.eventInterest || ''] || '🎯';
  // Parse spots from SE data or bloc event
  const getSpots = () => {
    if (!isB && se) {
      const parts = se.sp.split('/');
      return { filled: parseInt(parts[0]), total: parseInt(parts[1]) };
    }
    if (isB && be) return { filled: be.filledSpots, total: be.totalSpots };
    return { filled: 0, total: 0 };
  };
  const spots = getSpots();
  const mockAttendees = FRIENDS.slice(0, spots.filled);
  const openCount = spots.total - spots.filled;

  return (
    <div ref={ref} onClick={tap} style={{ position: 'absolute', inset: 0, zIndex: 100, background: '#000', overflow: 'hidden' }}>
      {/* BG */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {hero && <img src={hero} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.35 }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.2),rgba(0,0,0,0.5) 40%,rgba(0,0,0,0.95))' }} />
      </div>
      {/* Progress */}
      <div style={{ position: 'absolute', top: 8, left: 16, right: 16, display: 'flex', gap: 3, zIndex: 30 }}>
        {Array.from({ length: tot }).map((_, i) => <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= sub ? '#fff' : 'rgba(255,255,255,0.3)' }} />)}
      </div>
      {/* All content layered over BG */}
      <div style={{ position: 'relative', zIndex: 20, height: '100%', display: 'flex', flexDirection: 'column', padding: '20px 16px 12px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          {isB ? <div style={{ width: 32, height: 32, borderRadius: 8, background: C.cd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, border: `2px solid ${C.ac}` }}>{s.blocIcon}</div> : s.fromPhoto ? <Av src={s.fromPhoto} size={32} ring={C.ac} /> : null}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{isB ? s.blocName : s.fromName}</div>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>{isB ? `${bE.length} events` : `invited you · ${s.eventTimeLeft}`}</div>
          </div>
          <button onClick={e => { e.stopPropagation(); onClose(); }} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontSize: 14 }}>✕</button>
        </div>

        {/* Event content */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {!isB && se ? <>
            {/* SUB 0: Event Overview */}
            {sub === 0 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ fontSize: 22 }}>{ic}</span>
                <div style={{ fontSize: 17, fontWeight: 700, color: '#fff' }}>{se.ti}</div>
              </div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>📅 {se.dt} · 📍 {se.lo} · 👥 {se.sp}</div>

              <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                {s.fromPhoto ? <Av src={s.fromPhoto} size={24} ring={C.ac} /> : null}
                <div style={{ flex: 1, background: 'rgba(255,255,255,0.08)', borderRadius: '4px 12px 12px 12px', padding: '8px 12px' }}>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.8)', lineHeight: 1.4 }}>{se.msg}</div>
                </div>
              </div>

              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Who's playing ({spots.filled}/{spots.total})</div>
              <div style={{ display: 'flex', gap: spots.total > 8 ? 3 : 6, marginBottom: 10, flexWrap: 'wrap' }}>
                {mockAttendees.map(f => <div key={f.id} style={{ textAlign: 'center', width: spots.total > 8 ? 36 : 46 }}><Av src={f.photo} size={spots.total > 8 ? 30 : 40} ring={C.ac} style={{ margin: '0 auto' }} /><div style={{ fontSize: spots.total > 8 ? 7 : 8, color: 'rgba(255,255,255,0.6)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name.split(' ')[0]}</div></div>)}
                {Array.from({ length: openCount }).map((_, i) => <div key={`o${i}`} style={{ textAlign: 'center', width: spots.total > 8 ? 36 : 46 }}><div style={{ width: spots.total > 8 ? 30 : 40, height: spots.total > 8 ? 30 : 40, borderRadius: '50%', border: '1.5px dashed rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: spots.total > 8 ? 11 : 14, color: 'rgba(255,255,255,0.25)', margin: '0 auto' }}>+</div><div style={{ fontSize: spots.total > 8 ? 7 : 8, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>Open</div></div>)}
              </div>

              <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  {s.fromPhoto ? <Av src={s.fromPhoto} size={36} ring={C.ac} /> : null}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>{se.pl} 👑</div>
                    <div style={{ fontSize: 10, color: C.ac }}>{se.ps}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, marginBottom: 6 }}>
                  {[{ v: '14', l: 'Events' }, { v: '2', l: '🏆' }, { v: '0', l: 'No Shows' }].map(st => <div key={st.l} style={{ textAlign: 'center' }}><div style={{ fontSize: 13, fontWeight: 700, color: C.ac }}>{st.v}</div><div style={{ fontSize: 8, color: 'rgba(255,255,255,0.4)' }}>{st.l}</div></div>)}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
                    <span style={{ fontSize: 10 }}>🏫</span><span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>BSU Rec</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '3px 8px', background: 'rgba(255,255,255,0.06)', borderRadius: 8 }}>
                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>👥 3 mutual friends</span>
                  </div>
                </div>
              </div>
            </>}

            {/* SUB 1: Free Agent Profiles */}
            {sub === 1 && se.faCount > 0 && <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 18 }}>{ic}</span>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{se.ti}</div>
                <div style={{ marginLeft: 'auto', fontSize: 10, color: C.yl, fontWeight: 600 }}>👤 {se.faCount} Free Agent{se.faCount > 1 ? 's' : ''}</div>
              </div>
              {STORY_FAS.slice(0, se.faCount).map(fa => (
                <div key={fa.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.06)', borderRadius: 12, marginBottom: 8, border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Av src={fa.photo} size={42} ring={C.yl} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{fa.name}</span>
                      <span style={{ fontSize: 8, padding: '2px 6px', borderRadius: 5, background: C.yl + '25', color: C.yl, fontWeight: 600 }}>{fa.skillLevel}</span>
                    </div>
                    <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginBottom: 3 }}>{fa.age} · {fa.gender} · {fa.eventsAttended} events · {fa.trophyCount} 🏆 · {fa.noShows} NS</div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 6px', background: 'rgba(255,255,255,0.06)', borderRadius: 6 }}>
                        <span style={{ fontSize: 8 }}>🏛️</span><span style={{ fontSize: 8, color: 'rgba(255,255,255,0.5)' }}>{fa.mutualBlocs} mutual bloc{fa.mutualBlocs > 1 ? 's' : ''}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 6px', background: 'rgba(255,255,255,0.06)', borderRadius: 6 }}>
                        <span style={{ fontSize: 8 }}>👥</span><span style={{ fontSize: 8, color: 'rgba(255,255,255,0.5)' }}>{fa.mutualContacts} mutual</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </>}
          </> : null}

          {isB && be ? <>
            {/* Title + details */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 22 }}>{ic}</span>
              <div style={{ fontSize: 17, fontWeight: 700, color: '#fff' }}>{be.title}</div>
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>📅 {be.dateLabel} · 👥 {be.filledSpots}/{be.totalSpots} · ⏰ {be.timeLeft}</div>

            {/* Mission */}
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', lineHeight: 1.4, marginBottom: 10 }}>{be.mission}</div>

            {/* Attendees */}
            <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Who's playing ({spots.filled}/{spots.total})</div>
            <div style={{ display: 'flex', gap: spots.total > 8 ? 3 : 6, marginBottom: 10, flexWrap: 'wrap' }}>
              {mockAttendees.map(f => <div key={f.id} style={{ textAlign: 'center', width: spots.total > 8 ? 36 : 46 }}><Av src={f.photo} size={spots.total > 8 ? 30 : 40} ring={C.ac} style={{ margin: '0 auto' }} /><div style={{ fontSize: spots.total > 8 ? 7 : 8, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>{f.name.split(' ')[0]}</div></div>)}
              {Array.from({ length: openCount }).map((_, i) => <div key={`o${i}`} style={{ textAlign: 'center', width: spots.total > 8 ? 36 : 46 }}><div style={{ width: spots.total > 8 ? 30 : 40, height: spots.total > 8 ? 30 : 40, borderRadius: '50%', border: '1.5px dashed rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: spots.total > 8 ? 11 : 14, color: 'rgba(255,255,255,0.25)', margin: '0 auto' }}>+</div><div style={{ fontSize: spots.total > 8 ? 7 : 8, color: 'rgba(255,255,255,0.3)', marginTop: 2 }}>Open</div></div>)}
            </div>

            {/* Planner — compact */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: 'rgba(255,255,255,0.06)', borderRadius: 10, marginBottom: 8 }}>
              <Av src={be.plannerPhoto} size={30} ring={C.ac} />
              <div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 600, color: '#fff' }}>{be.plannerName} 👑</div><div style={{ fontSize: 9, color: C.ac }}>Event Planner</div></div>
            </div>

            {/* Bloc profile */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: 'rgba(255,255,255,0.04)', borderRadius: 10, border: '1px solid rgba(255,255,255,0.08)' }}>
              {bloc ? <>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: C.cd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, border: `1px solid rgba(255,255,255,0.1)` }}>{s.blocIcon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#fff' }}>{bloc.name}</div>
                  <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)' }}>{bloc.memberCount} members · {bloc.events.length} events</div>
                </div>
                <div style={{ fontSize: 8, padding: '3px 8px', borderRadius: 6, background: C.ac + '20', color: C.ac, fontWeight: 600 }}>Member</div>
              </> : null}
            </div>
          </> : null}
        </div>

        {/* Single CTA */}
        <div style={{ paddingTop: 12 }}>
          <button onClick={e => e.stopPropagation()} style={{ width: '100%', padding: 12, border: 'none', background: C.ac, color: '#000', borderRadius: 14, fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>I'm Interested</button>
        </div>
      </div>
    </div>
  );
}

// ─── Stories Ribbon ──────────────────────────────────────────────
function StoriesRibbon({ stories, onCreateEvent, onStoryTap }: { stories: Story[]; onCreateEvent: () => void; onStoryTap: (i: number) => void }) {
  return (
    <div style={{ padding: '10px 8px', display: 'flex', justifyContent: 'space-evenly', alignItems: 'flex-start', borderBottom: `1px solid ${C.bd}` }}>
      <div onClick={onCreateEvent} style={{ cursor: 'pointer', textAlign: 'center', width: 48 }}>
        <div style={{ width: 46, height: 46, borderRadius: '50%', position: 'relative', margin: '0 auto' }}><div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: `2px solid ${C.ac}` }}><img src={CURRENT_USER.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /></div><div style={{ position: 'absolute', bottom: -2, right: -2, width: 16, height: 16, borderRadius: '50%', background: C.ac, border: `2px solid ${C.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700, color: '#000' }}>+</div></div>
        <div style={{ fontSize: 8, color: C.ac, marginTop: 3, fontWeight: 600 }}>Plan Event</div>
      </div>
      {stories.map((s, i) => (
        <div key={s.id} onClick={() => onStoryTap(i)} style={{ cursor: 'pointer', textAlign: 'center', width: 48 }}>
          <div style={{ width: 46, height: 46, borderRadius: s.type === 'invite' ? '50%' : 12, padding: 2, margin: '0 auto', background: s.unread ? 'linear-gradient(135deg,#34d399,#059669)' : `linear-gradient(135deg,${C.bd},${C.td})` }}><div style={{ width: '100%', height: '100%', borderRadius: s.type === 'invite' ? '50%' : 10, overflow: 'hidden', border: `2px solid ${C.bg}` }}>{s.type === 'invite' && s.fromPhoto ? <img src={s.fromPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <div style={{ width: '100%', height: '100%', background: C.cd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{s.blocIcon}</div>}</div></div>
          <div style={{ fontSize: 8, color: s.unread ? C.tx : C.td, marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: s.unread ? 600 : 400 }}>{s.type === 'invite' ? s.fromName?.split(' ')[0] : s.blocName}</div>
        </div>
      ))}
    </div>
  );
}

// ─── Slot Action Overlay ────────────────────────────────────────
function SlotActionOverlay({ ev, role, onClose }: { ev: CliqEvent; role: string; onClose: () => void }) {
  const [tab, setTab] = useState<'contacts' | 'agents'>('contacts');
  const isP = role === 'planner';
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, background: C.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: `1px solid ${C.bd}`, background: C.sf }}><span onClick={onClose} style={{ fontSize: 20, cursor: 'pointer', marginRight: 12 }}>‹</span><div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 600 }}>{isP ? 'Fill Open Spot' : 'Suggest Someone'}</div><div style={{ fontSize: 11, color: C.ts }}>{ev.title}</div></div></div>
      {isP && <div style={{ display: 'flex', gap: 6, padding: '10px 16px' }}><button onClick={() => setTab('contacts')} style={{ flex: 1, padding: 7, borderRadius: 10, background: tab === 'contacts' ? C.ac : C.sf, color: tab === 'contacts' ? '#000' : C.ts, border: tab === 'contacts' ? 'none' : `1px solid ${C.bd}`, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>👥 Contacts</button><button onClick={() => setTab('agents')} style={{ flex: 1, padding: 7, borderRadius: 10, background: tab === 'agents' ? C.yl : C.sf, color: tab === 'agents' ? '#000' : C.ts, border: tab === 'agents' ? 'none' : `1px solid ${C.bd}`, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>👤 Free Agents</button></div>}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px 16px' }}>
        {tab === 'contacts' && FRIENDS.map(f => <div key={f.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 6, background: C.cd, borderRadius: 12, border: `1px solid ${C.bd}` }}><Av src={f.photo} size={34} /><div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{f.name}</div><div style={{ fontSize: 9, color: C.ts }}>{f.totalEvents} events</div></div><button style={{ background: C.ac, color: '#000', border: 'none', borderRadius: 10, padding: '5px 12px', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{isP ? 'Invite' : 'Suggest'}</button></div>)}
        {tab === 'agents' && FREE_AGENTS.map(fa => <div key={fa.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', marginBottom: 6, background: C.cd, borderRadius: 12, border: `1px solid ${C.bd}` }}><Av src={fa.photo} size={34} ring={C.yl} /><div style={{ flex: 1 }}><div style={{ fontSize: 11, fontWeight: 600 }}>{fa.name} <span style={{ fontSize: 8, color: C.yl }}>{fa.skillLevel}</span></div><div style={{ fontSize: 9, color: C.ts }}>{fa.eventsAttended} events · {fa.trophyCount} 🏆</div></div><button style={{ background: C.yl, color: '#000', border: 'none', borderRadius: 10, padding: '5px 10px', fontSize: 9, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Invite FA</button></div>)}
      </div>
    </div>
  );
}

// ─── Chat + Activity Log ────────────────────────────────────────
function ChatOverlay({ ev, onClose }: { ev: CliqEvent; onClose: () => void }) {
  const acts = [
    ...(ev.clique.filter(a => a.status === 'attending').map((a, i) => ({ type: 'accept', name: a.name, photo: a.photo, time: `${i + 2}h ago` }))),
    ...(ev.bench.filter(a => a.status === 'declined').slice(0, 2).map((a, i) => ({ type: 'decline', name: a.name, photo: a.photo, time: `${i + 4}h ago` }))),
    ...(ev.clique.length > 1 ? [{ type: 'suggest', name: ev.clique[1].name, photo: ev.clique[1].photo, sugName: FREE_AGENTS[0]?.name || 'Carlos', sugPhoto: FREE_AGENTS[0]?.photo || '', time: '1h ago' }] : []),
    ...(ev.lastMessage ? [{ type: 'message', name: ev.lastMessage.name, photo: ev.lastMessage.photo, text: ev.lastMessage.text, time: '30m ago' }] : []),
  ];
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 100, background: C.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: `1px solid ${C.bd}`, background: C.sf }}><span onClick={onClose} style={{ fontSize: 20, cursor: 'pointer', marginRight: 12 }}>‹</span><div style={{ flex: 1 }}><div style={{ fontSize: 15, fontWeight: 600 }}>{ev.title}</div><div style={{ fontSize: 11, color: C.ts }}>Activity & Chat</div></div></div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px' }}>
        {acts.map((a, i) => <div key={i} style={{ marginBottom: 12 }}>
          {a.type === 'accept' && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Av src={a.photo} size={28} ring={C.ac} /><div style={{ flex: 1 }}><div style={{ fontSize: 12 }}><span style={{ fontWeight: 600 }}>{a.name}</span> <span style={{ color: C.ac }}>accepted</span></div><div style={{ fontSize: 9, color: C.td }}>{a.time}</div></div><div style={{ width: 8, height: 8, borderRadius: '50%', background: C.ac }} /></div>}
          {a.type === 'decline' && <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Av src={a.photo} size={28} ring={C.rd} /><div style={{ flex: 1 }}><div style={{ fontSize: 12 }}><span style={{ fontWeight: 600 }}>{a.name}</span> <span style={{ color: C.rd }}>declined</span></div><div style={{ fontSize: 9, color: C.td }}>{a.time}</div></div><div style={{ width: 8, height: 8, borderRadius: '50%', background: C.rd }} /></div>}
          {a.type === 'suggest' && <div style={{ background: C.cd, borderRadius: 12, padding: 10, border: `1px solid ${C.yl}30` }}><div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}><Av src={a.photo} size={24} /><div style={{ fontSize: 11 }}><span style={{ fontWeight: 600 }}>{a.name}</span> <span style={{ color: C.yl }}>suggested</span></div><div style={{ fontSize: 9, color: C.td, marginLeft: 'auto' }}>{a.time}</div></div><div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: C.sf, borderRadius: 10 }}><Av src={(a as any).sugPhoto} size={34} ring={C.yl} /><div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{(a as any).sugName}</div><div style={{ fontSize: 9, color: C.ts }}>Free Agent</div></div></div>{ev.isOwnEvent && <div style={{ display: 'flex', gap: 6, marginTop: 8 }}><button style={{ flex: 1, padding: 6, borderRadius: 8, background: C.yl, color: '#000', border: 'none', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Invite as FA</button><button style={{ flex: 1, padding: 6, borderRadius: 8, background: C.ac, color: '#000', border: 'none', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Invite to Clique</button></div>}</div>}
          {a.type === 'message' && <div style={{ display: 'flex', gap: 8 }}><Av src={a.photo} size={28} /><div><div style={{ fontSize: 11, fontWeight: 600, marginBottom: 2 }}>{a.name} <span style={{ fontWeight: 400, color: C.td, fontSize: 9 }}>{a.time}</span></div><div style={{ fontSize: 12, color: C.ts, background: C.sf, borderRadius: '4px 14px 14px 14px', padding: '8px 12px' }}>{(a as any).text}</div></div></div>}
        </div>)}
      </div>
      <div style={{ padding: '10px 16px 16px', borderTop: `1px solid ${C.bd}`, display: 'flex', gap: 8, flexShrink: 0, background: C.bg }}><input placeholder="Type a message..." style={{ flex: 1, background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 20, padding: '10px 16px', color: C.tx, fontSize: 13, fontFamily: 'inherit', outline: 'none' }} /><button style={{ background: C.ac, border: 'none', borderRadius: 20, padding: '8px 16px', color: '#000', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>Send</button></div>
    </div>
  );
}

// ─── Event Feed Card ────────────────────────────────────────────
function EventFeedCard({ ev, onChat }: { ev: CliqEvent; onChat: () => void }) {
  const [slide, setSlide] = useState(0);
  const [rsvp, setRsvp] = useState<string>(ev.isOwnEvent ? 'attending' : 'pending');
  const [slotPanel, setSlotPanel] = useState(false);
  const icon = INTEREST_ICONS[ev.interest] || '🎯';
  const timer = parseTimeLeft(ev.timeLeft);
  const isPast = ev.isPast;
  const isSelfFA = ev.freeAgents.some(fa => fa.isSelf);
  const role: 'planner' | 'member' | 'fa' = ev.isOwnEvent ? 'planner' : isSelfFA ? 'fa' : 'member';

  // Build slides: overview, roster, mission, blocs?, individual FA slides, planner?
  const slides: string[] = ['overview', 'roster', 'mission'];
  if (ev.visibility === 'public' && ev.blocIds.length > 0) slides.push('blocs');
  ev.freeAgents.forEach((_, i) => slides.push(`fa-${i}`));
  if (role === 'fa') slides.push('planner');

  const confirmed: Attendee[] = [
    // Planner always first with 👑
    { id: ev.plannerId, name: ev.isOwnEvent ? CURRENT_USER.name : ev.plannerName, photo: ev.isOwnEvent ? CURRENT_USER.photo : ev.plannerPhoto, status: 'attending' as const },
    // Then other confirmed clique members (excluding planner to avoid dupe)
    ...ev.clique.filter(a => a.status === 'attending' && a.id !== ev.plannerId),
  ];
  const allAtt: Attendee[] = [
    { id: ev.plannerId, name: ev.isOwnEvent ? CURRENT_USER.name : ev.plannerName, photo: ev.isOwnEvent ? CURRENT_USER.photo : ev.plannerPhoto, status: 'attending' as const },
    ...ev.clique.filter(a => a.id !== ev.plannerId),
  ];
  const open = ev.totalSpots - ev.filledSpots;

  // Grid sizing based on total items shown on overview (confirmed + FAs + open)
  const overviewCount = confirmed.length + ev.freeAgents.length + open;
  const sz = avSize(overviewCount);
  const nm = nmSize(overviewCount);
  const cw = cellW(overviewCount);
  // Roster uses totalSpots for sizing
  const rsz = avSize(ev.totalSpots);
  const rnm = nmSize(ev.totalSpots);
  const rcw = cellW(ev.totalSpots);

  const handleTap = (e: React.MouseEvent) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - r.left;
    if (x < r.width * 0.2) setSlide(s => Math.max(0, s - 1));
    else if (x > r.width * 0.8) setSlide(s => Math.min(slides.length - 1, s + 1));
  };

  return (
    <div style={{ margin: '0 0 4px', background: C.cd, borderTop: `1px solid ${C.bd}`, borderBottom: `1px solid ${C.bd}`, opacity: isPast ? 0.5 : 1, position: 'relative' }}>
      {slotPanel && <SlotActionOverlay ev={ev} role={role} onClose={() => setSlotPanel(false)} />}

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px 4px' }}>
        <Av src={ev.plannerPhoto} size={28} ring={ev.isOwnEvent ? C.ac : undefined} />
        <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{ev.isOwnEvent ? 'You' : ev.plannerName}<span style={{ fontWeight: 400, color: C.ts }}> · {icon} {ev.interest}</span></div><div style={{ fontSize: 9, color: C.td }}>{ev.dateLabel} · {ev.location.split(' ').slice(0, 3).join(' ')}</div></div>
        {!isPast && <div style={{ fontSize: 9, color: timer.color, fontWeight: 600 }}>{ev.timeLeft}</div>}
        {isPast && isSelfFA && <div style={{ background: C.or + '20', border: `1px solid ${C.or}50`, borderRadius: 6, padding: '2px 6px', fontSize: 8, fontWeight: 600, color: C.or }}>⭐ Rate</div>}
      </div>
      {!isPast && <div style={{ height: 2, background: C.bd, margin: '0 12px' }}><div style={{ height: '100%', borderRadius: 1, background: timer.color, width: `${timer.pct}%`, transition: 'width 0.3s' }} /></div>}

      <div onClick={handleTap} style={{ padding: '10px 12px 0', cursor: 'pointer' }}>
        <div>

        {/* OVERVIEW: confirmed + FAs + open slots */}
        {slides[slide] === 'overview' && <div>
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 3 }}>{ev.title}</div>
          <div style={{ fontSize: 11, color: C.ts, marginBottom: 12, lineHeight: 1.3 }}>{ev.mission.length > 90 ? ev.mission.slice(0, 90) + '...' : ev.mission}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginBottom: 12 }}>
            {/* Confirmed clique — green rings */}
            {confirmed.map((a, idx) => (
              <div key={a.id} style={{ textAlign: 'center', width: cw }}>
                <Av src={a.photo} size={sz} ring={C.ac} style={{ margin: '0 auto' }} />
                <div style={{ fontSize: nm, marginTop: 1, color: C.ts, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.id === CURRENT_USER.id ? 'You' : a.name.split(' ')[0]}</div>
                {a.id === ev.plannerId && <div style={{ fontSize: nm, color: C.yl }}>👑</div>}
              </div>
            ))}
            {/* Free Agents — yellow rings, individual faces */}
            {ev.freeAgents.map(fa => (
              <div key={fa.id} style={{ textAlign: 'center', width: cw }}>
                <Av src={fa.photo} size={sz} ring={C.yl} style={{ margin: '0 auto' }} />
                <div style={{ fontSize: nm, marginTop: 1, color: C.ts, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fa.isSelf ? 'You' : fa.name.split(' ')[0]}</div>
                <div style={{ fontSize: Math.max(nm - 1, 6), color: C.yl }}>FA</div>
              </div>
            ))}
            {/* Open slots */}
            {Array.from({ length: open }).map((_, i) => (
              <div key={`o${i}`} onClick={e => { e.stopPropagation(); if (!isPast) setSlotPanel(true); }} style={{ textAlign: 'center', width: cw, cursor: isPast ? 'default' : 'pointer' }}>
                <div style={{ width: sz, height: sz, borderRadius: '50%', border: `1.5px dashed ${C.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz * 0.35, color: C.td, margin: '0 auto' }}>+</div>
                <div style={{ fontSize: nm, marginTop: 1, color: C.td }}>Open</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
            <div style={{ flex: 1, height: 5, borderRadius: 3, background: C.bd }}><div style={{ height: '100%', borderRadius: 3, background: ev.filledSpots >= ev.totalSpots ? C.ac : C.ts, width: `${(ev.filledSpots / ev.totalSpots) * 100}%` }} /></div>
            <span style={{ fontSize: 12, fontWeight: 700, color: ev.filledSpots >= ev.totalSpots ? C.ac : C.tx }}>{ev.filledSpots}/{ev.totalSpots}</span>
          </div>
          {!isPast && !ev.isOwnEvent && <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={e => { e.stopPropagation(); setRsvp(rsvp === 'attending' ? 'pending' : 'attending'); }} style={{ flex: 1, padding: 10, borderRadius: 12, border: rsvp === 'attending' ? 'none' : `1px solid ${C.bd}`, background: rsvp === 'attending' ? C.ac : C.sf, color: rsvp === 'attending' ? '#000' : C.ts, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{rsvp === 'attending' ? '✓ Attending' : 'Attend'}</button>
            <button onClick={e => { e.stopPropagation(); setRsvp(rsvp === 'declined' ? 'pending' : 'declined'); }} style={{ padding: '10px 14px', borderRadius: 12, border: `1px solid ${C.bd}`, background: rsvp === 'declined' ? C.rd + '20' : C.sf, color: rsvp === 'declined' ? C.rd : C.ts, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>{rsvp === 'declined' ? '✗ Out' : 'Decline'}</button>
          </div>}
          {isPast && <div style={{ textAlign: 'center', color: C.td, fontSize: 10 }}>✓ Completed</div>}
        </div>}

        {/* ROSTER */}
        {slides[slide] === 'roster' && <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}><div style={{ fontSize: 13, fontWeight: 600 }}>Team {ev.filledSpots}/{ev.totalSpots}</div><div style={{ display: 'flex', gap: 6 }}>{[{ c: C.ac, l: 'In' }, { c: C.rd, l: 'Out' }, { c: C.td, l: '?' }, { c: C.yl, l: 'FA' }].map(s => <div key={s.l} style={{ display: 'flex', alignItems: 'center', gap: 2 }}><div style={{ width: 5, height: 5, borderRadius: '50%', background: s.c }} /><span style={{ fontSize: 8, color: C.ts }}>{s.l}</span></div>)}</div></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 8 }}>
            {allAtt.map(a => <div key={a.id} style={{ textAlign: 'center', width: rcw }}><Av src={a.photo} size={rsz} ring={SC[a.status]} style={{ margin: '0 auto' }} /><div style={{ fontSize: rnm, marginTop: 1, color: C.ts, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name.split(' ')[0]}</div>{a.id === ev.plannerId && <div style={{ fontSize: rnm, color: C.yl }}>👑</div>}</div>)}
            {Array.from({ length: open }).map((_, i) => <div key={`o${i}`} style={{ textAlign: 'center', width: rcw }}><div style={{ width: rsz, height: rsz, borderRadius: '50%', border: `1.5px dashed ${C.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: rsz * 0.35, color: C.td, margin: '0 auto' }}>+</div></div>)}
          </div>
          {ev.bench.length > 0 && <><div style={{ fontSize: 10, fontWeight: 600, color: C.td, marginBottom: 4 }}>Bench ({ev.bench.length})</div><div style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>{ev.bench.map(a => <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '2px 6px 2px 2px', background: C.sf, borderRadius: 12 }}><Av src={a.photo} size={16} ring={SC[a.status]} /><span style={{ fontSize: 8, color: C.ts }}>{a.name.split(' ')[0]}</span></div>)}</div></>}
        </div>}

        {/* MISSION */}
        {slides[slide] === 'mission' && <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Mission</div>
          <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.5, marginBottom: 10 }}>{ev.mission}</div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Event Rules</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>{[['📍', 'Location', ev.location], ['⏰', 'Join by', ev.joinByTime || 'Anytime'], ['🔄', 'Drop', ev.noFaultDrop || 'N/A'], ['📢', 'Ad cutoff', ev.adCutoff || 'N/A']].map(([ic, l, v]) => <div key={l as string} style={{ background: C.sf, borderRadius: 8, padding: '5px 8px' }}><div style={{ fontSize: 8, color: C.td }}>{ic} {l}</div><div style={{ fontSize: 10, fontWeight: 500, marginTop: 1 }}>{v}</div></div>)}</div>
        </div>}

        {/* BLOCS */}
        {slides[slide] === 'blocs' && <div>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Advertised On</div>
          {BLOCS.filter(b => ev.blocIds.includes(b.id)).map(b => <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, background: C.sf, borderRadius: 10, marginBottom: 4 }}><div style={{ width: 28, height: 28, borderRadius: 6, overflow: 'hidden', flexShrink: 0 }}><img src={b.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div><div style={{ flex: 1 }}><div style={{ fontSize: 10, fontWeight: 600 }}>{b.icon} {b.name}</div><div style={{ fontSize: 8, color: C.ts }}>{b.memberCount} members</div></div></div>)}
          <div style={{ padding: '5px 8px', background: C.ac + '10', borderRadius: 8, marginTop: 4, fontSize: 9, color: C.ac }}>📡 {BLOCS.filter(b => ev.blocIds.includes(b.id)).reduce((s, b) => s + b.memberCount, 0)} viewers</div>
        </div>}

        {/* INDIVIDUAL FA PROFILE SLIDES */}
        {slides[slide]?.startsWith('fa-') && (() => {
          const idx = parseInt(slides[slide].split('-')[1]);
          const fa = ev.freeAgents[idx];
          if (!fa) return null;
          return <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 9, color: C.yl, marginBottom: 6, fontWeight: 600 }}>FREE AGENT {idx + 1} of {ev.freeAgents.length}</div>
            <Av src={fa.photo} size={72} ring={C.yl} style={{ margin: '0 auto 6px' }} />
            <div style={{ fontSize: 16, fontWeight: 700 }}>{fa.isSelf ? `${fa.name} (You)` : fa.name}</div>
            <div style={{ fontSize: 11, color: C.ts, marginTop: 2 }}>{fa.age} · {fa.gender} · <span style={{ color: C.yl }}>{fa.skillLevel}</span></div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, margin: '10px 0' }}>
              {[{ v: fa.eventsAttended, l: 'Events' }, { v: fa.trophyCount, l: '🏆' }, { v: fa.noShows, l: 'NS' }].map(s => <div key={s.l}><div style={{ fontSize: 16, fontWeight: 700, color: s.l === 'NS' && s.v > 0 ? C.rd : C.ac }}>{s.v}</div><div style={{ fontSize: 8, color: C.ts }}>{s.l}</div></div>)}
            </div>
            <div style={{ fontSize: 11, color: C.ts, lineHeight: 1.4, textAlign: 'left', marginBottom: 8, padding: '0 4px' }}>{fa.mission}</div>
            <div style={{ textAlign: 'left', marginBottom: 8 }}>{fa.accolades.slice(0, 5).map(a => <Bdg key={a} label={a} />)}</div>
          </div>;
        })()}

        {/* PLANNER PROFILE (FA view) */}
        {slides[slide] === 'planner' && <div style={{ textAlign: 'center', paddingTop: 8 }}>
          <div style={{ fontSize: 9, color: C.td, marginBottom: 6 }}>Event Planner</div>
          <Av src={ev.plannerPhoto} size={52} ring={C.ac} style={{ margin: '0 auto 4px' }} />
          <div style={{ fontSize: 14, fontWeight: 700 }}>{ev.plannerName} 👑</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, margin: '8px 0' }}>{[{ v: '14', l: 'Events' }, { v: '1', l: '🏆' }, { v: '0', l: 'NS' }].map(s => <div key={s.l}><div style={{ fontSize: 15, fontWeight: 700, color: C.ac }}>{s.v}</div><div style={{ fontSize: 8, color: C.ts }}>{s.l}</div></div>)}</div>
          <button onClick={e => e.stopPropagation()} style={{ background: C.ac, color: '#000', border: 'none', borderRadius: 10, padding: '7px 18px', fontSize: 10, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>View Profile</button>
        </div>}

        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 5, padding: '8px 0 6px' }}>
          {slides.map((_, i) => <div key={i} onClick={e => { e.stopPropagation(); setSlide(i); }} style={{ width: i === slide ? 16 : 6, height: 6, borderRadius: 3, background: i === slide ? (slides[i]?.startsWith('fa') ? C.yl : C.ac) : C.bd, transition: 'all 0.2s', cursor: 'pointer' }} />)}
        </div>
        {/* Chat preview */}
        <div onClick={e => { e.stopPropagation(); onChat(); }} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0 4px', cursor: 'pointer', borderTop: `1px solid ${C.bd}`, marginTop: 6 }}>
          {ev.lastMessage ? <><Av src={ev.lastMessage.photo} size={20} /><div style={{ fontSize: 11, color: C.ts, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}><span style={{ fontWeight: 600, color: C.tx }}>{ev.lastMessage.name.split(' ')[0]}</span> {ev.lastMessage.text}</div></> : <div style={{ fontSize: 11, color: C.td }}>tap to chat</div>}
          <span style={{ fontSize: 9, color: C.td }}>💬</span>
        </div>
      </div>
    </div>
  );
}

// ─── Main ───────────────────────────────────────────────────────
interface EventsTabProps { onCreateEvent?: () => void; }
export default function EventsTab({ onCreateEvent }: EventsTabProps) {
  const [storyIdx, setStoryIdx] = useState<number | null>(null);
  const [chatEv, setChatEv] = useState<CliqEvent | null>(null);
  const feed = [...EVENTS, ...PAST_EVENTS];
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx }}>
      {storyIdx !== null && <FullscreenStory stories={STORIES} startIndex={storyIdx} onClose={() => setStoryIdx(null)} />}
      {chatEv && <ChatOverlay ev={chatEv} onClose={() => setChatEv(null)} />}
      <div style={{ padding: '12px 16px 8px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 17, fontWeight: 700 }}>Events</div></div>
      <StoriesRibbon stories={STORIES} onCreateEvent={onCreateEvent || (() => {})} onStoryTap={i => setStoryIdx(i)} />
      <div style={{ flex: 1, overflowY: 'auto' }}>{feed.map(ev => <EventFeedCard key={ev.id} ev={ev} onChat={() => setChatEv(ev)} />)}<div style={{ height: 8 }} /></div>
    </div>
  );
}
