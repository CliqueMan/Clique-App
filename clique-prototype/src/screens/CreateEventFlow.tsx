import { useState } from 'react';
import { C, INTEREST_ICONS, ACCOLADE_ICONS, ALL_INTERESTS, FRIENDS, BLOCS, FREE_AGENTS, INTEREST_HERO, CURRENT_USER } from '../data';
import type { FreeAgent, SkillLevel } from '../data';

const Av = ({ src, size = 40, ring }: { src: string; size?: number; ring?: string }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, overflow: 'hidden', border: ring ? `2.5px solid ${ring}` : 'none', padding: ring ? 2 : 0 }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Bdg = ({ label }: { label: string }) => {
  const n = label.replace(/\(.*/, '');
  return <span style={{ background: C.ad, color: C.ac, borderRadius: 12, padding: '3px 10px', fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3, margin: 2 }}>{ACCOLADE_ICONS[n] || '🏅'} {label}</span>;
};

const USER_INTERESTS = CURRENT_USER.interests.map(i => i.name);
const TOP_INTERESTS = [...USER_INTERESTS, ...ALL_INTERESTS.filter(i => !USER_INTERESTS.includes(i))].slice(0, 6);
const OTHER_INTERESTS = ALL_INTERESTS.filter(i => !TOP_INTERESTS.includes(i));
const LEVELS: SkillLevel[] = ['Beginner', 'Casual', 'Intermediate', 'Competitive', 'Advanced'];

function calcSignal(blocIds: number[], gender: string, ageMin: string, ageMax: string, skillMin: number, skillMax: number) {
  const total = BLOCS.filter(b => blocIds.includes(b.id)).reduce((s, b) => s + b.memberCount, 0);
  if (total === 0) return { total: 0, filtered: 0, pct: 100 };
  let f = 1.0;
  if (gender === 'Male only' || gender === 'Female only') f *= 0.48;
  else if (gender === 'Co-ed') f *= 0.85;
  const mn = parseInt(ageMin) || 0, mx = parseInt(ageMax) || 99;
  if (mn > 0 || mx < 99) f *= Math.max(0.1, Math.min(1, (Math.min(mx, 65) - Math.max(mn, 16)) / 49));
  const sr = skillMax - skillMin + 1;
  if (sr < 5) f *= sr / 5;
  const filtered = Math.round(total * f);
  return { total, filtered, pct: Math.round((filtered / total) * 100) };
}

interface Props { onBack: () => void; onDone: () => void; }

export default function CreateEventFlow({ onBack, onDone }: Props) {
  const [step, setStep] = useState(1);
  const [interest, setInterest] = useState('');
  const [title, setTitle] = useState('');
  const [mission, setMission] = useState('');
  const [location, setLocation] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [spots, setSpots] = useState(4);
  const [teams, setTeams] = useState(1);
  const [isPublic, setIsPublic] = useState(false);
  const [selFriends, setSelFriends] = useState<number[]>([]);
  const [selBlocs, setSelBlocs] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMore, setShowMore] = useState(false);
  // FA search
  const [faSearch, setFaSearch] = useState('');
  const [invitedFAs, setInvitedFAs] = useState<number[]>([]);
  // Filters
  const [genderPref, setGenderPref] = useState('Any');
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [skillMin, setSkillMin] = useState(0);
  const [skillMax, setSkillMax] = useState(4);

  const hero = INTEREST_HERO[interest] || '';
  const toggleF = (id: number) => setSelFriends(p => p.includes(id) ? p.filter(f => f !== id) : [...p, id]);
  const toggleB = (id: number) => setSelBlocs(p => p.includes(id) ? p.filter(b => b !== id) : [...p, id]);
  const toggleFA = (id: number) => setInvitedFAs(p => p.includes(id) ? p.filter(f => f !== id) : [...p, id]);
  const filteredOther = searchQuery ? OTHER_INTERESTS.filter(i => i.toLowerCase().includes(searchQuery.toLowerCase())) : OTHER_INTERESTS;

  // FAs matching event interest
  const matchingFAs = FREE_AGENTS.filter(fa => {
    if (interest && fa.interest !== interest) return false;
    if (faSearch && !fa.name.toLowerCase().includes(faSearch.toLowerCase())) return false;
    return true;
  });

  const signal = calcSignal(selBlocs, genderPref, ageMin, ageMax, skillMin, skillMax);
  const totalEvents = BLOCS.filter(b => selBlocs.includes(b.id)).reduce((s, b) => s + b.events.length, 0);

  const inp: React.CSSProperties = { width: '100%', padding: '12px 14px', background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 12, color: C.tx, fontSize: 14, fontFamily: 'inherit', outline: 'none' };
  const lbl: React.CSSProperties = { fontSize: 12, color: C.ts, marginBottom: 6, display: 'block', fontWeight: 500 };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx, height: '100%', minHeight: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}`, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span onClick={step === 1 ? onBack : () => setStep(step - 1)} style={{ cursor: 'pointer', fontSize: 20 }}>‹</span>
          <div><div style={{ fontSize: 17, fontWeight: 700 }}>Create Event</div><div style={{ fontSize: 11, color: C.ts }}>Step {step} of 3</div></div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>{[1, 2, 3].map(s => <div key={s} style={{ width: s === step ? 20 : 8, height: 8, borderRadius: 4, background: s <= step ? C.ac : C.bd, transition: 'all 0.2s' }} />)}</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        <div style={{ padding: 16, paddingBottom: 32 }}>

          {/* ── STEP 1: Event Details ── */}
          {step === 1 && <>
            {hero && <div style={{ height: 100, borderRadius: 16, overflow: 'hidden', marginBottom: 16, position: 'relative' }}>
              <img src={hero} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 40%,rgba(17,17,19,0.7))' }} />
              <div style={{ position: 'absolute', bottom: 10, left: 14, fontSize: 14, fontWeight: 600 }}>{INTEREST_ICONS[interest]} {interest}</div>
            </div>}

            <div style={{ marginBottom: 8 }}>
              <span style={lbl}>Select an Interest</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                {TOP_INTERESTS.map(int => {
                  const isMine = USER_INTERESTS.includes(int);
                  const selected = interest === int;
                  return (
                    <button key={int} onClick={() => { setInterest(int); setShowMore(false); setSearchQuery(''); }} style={{ padding: '14px 8px', borderRadius: 14, background: selected ? C.ac : C.cd, color: selected ? '#000' : C.tx, border: selected ? 'none' : `1px solid ${C.bd}`, fontSize: 12, fontWeight: selected ? 700 : 500, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 24 }}>{INTEREST_ICONS[int]}</span>
                      <span>{int}</span>
                      {isMine && !selected && <span style={{ fontSize: 8, color: C.ac, marginTop: -2 }}>Your interest</span>}
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              {!showMore ? (
                <button onClick={() => setShowMore(true)} style={{ width: '100%', padding: 10, borderRadius: 12, background: 'transparent', border: `1px dashed ${C.bd}`, color: C.ts, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>🔍 More interests...</button>
              ) : (
                <div>
                  <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="🔍 Search interests..." autoFocus style={{ ...inp, marginBottom: 8 }} />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {filteredOther.map(int => <button key={int} onClick={() => { setInterest(int); setShowMore(false); setSearchQuery(''); }} style={{ padding: '8px 14px', borderRadius: 12, background: interest === int ? C.ac : C.sf, color: interest === int ? '#000' : C.ts, border: interest === int ? 'none' : `1px solid ${C.bd}`, fontSize: 12, fontWeight: interest === int ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{INTEREST_ICONS[int] || '🎯'} {int}</button>)}
                    {filteredOther.length === 0 && <div style={{ padding: 12, color: C.td, fontSize: 12 }}>No matches for "{searchQuery}"</div>}
                  </div>
                </div>
              )}
            </div>
            <div style={{ marginBottom: 16 }}><span style={lbl}>Event Title</span><input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Doubles Tennis at Cole Park" style={inp} /></div>
            <div style={{ marginBottom: 16 }}><span style={lbl}>Mission</span><textarea value={mission} onChange={e => setMission(e.target.value)} placeholder="What's the plan? Who should come?" rows={3} style={{ ...inp, resize: 'none' }} /></div>
            <div style={{ marginBottom: 16 }}><span style={lbl}>Location</span><input value={location} onChange={e => setLocation(e.target.value)} placeholder="📍 Where's it happening?" style={inp} /></div>
            <div style={{ marginBottom: 16 }}><span style={lbl}>Date & Time</span><input value={dateTime} onChange={e => setDateTime(e.target.value)} placeholder="📅 e.g. Tomorrow 4pm" style={inp} /></div>
            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <span style={lbl}>Total Spots</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: C.cd, borderRadius: 14, padding: '10px 14px', border: `1px solid ${C.bd}` }}>
                  <button onClick={() => setSpots(Math.max(2, spots - 1))} style={{ width: 32, height: 32, borderRadius: '50%', background: C.sf, border: `1px solid ${C.bd}`, color: C.tx, fontSize: 16, cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <span style={{ fontSize: 22, fontWeight: 700, flex: 1, textAlign: 'center' }}>{spots}</span>
                  <button onClick={() => setSpots(spots + 1)} style={{ width: 32, height: 32, borderRadius: '50%', background: C.ac, border: 'none', color: '#000', fontSize: 16, cursor: 'pointer', fontWeight: 700, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <span style={lbl}>Teams</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: C.cd, borderRadius: 14, padding: '10px 14px', border: `1px solid ${C.bd}` }}>
                  <button onClick={() => setTeams(Math.max(1, teams - 1))} style={{ width: 32, height: 32, borderRadius: '50%', background: C.sf, border: `1px solid ${C.bd}`, color: C.tx, fontSize: 16, cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                  <span style={{ fontSize: 22, fontWeight: 700, flex: 1, textAlign: 'center' }}>{teams}</span>
                  <button onClick={() => setTeams(teams + 1)} style={{ width: 32, height: 32, borderRadius: '50%', background: C.ac, border: 'none', color: '#000', fontSize: 16, cursor: 'pointer', fontWeight: 700, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                </div>
              </div>
            </div>
            <div style={{ background: C.cd, borderRadius: 14, padding: 14, border: `1px solid ${C.bd}` }}>
              <div style={{ fontSize: 11, color: C.td, marginBottom: 8 }}>Slot Preview</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {Array.from({ length: spots }).map((_, i) => (
                  <div key={i} style={{ width: 36, height: 36, borderRadius: '50%', border: i === 0 ? `2px solid ${C.ac}` : `2px dashed ${C.bd}`, background: i === 0 ? C.ac + '20' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: i === 0 ? 14 : 16, color: i === 0 ? C.ac : C.td }}>{i === 0 ? '🧑' : '+'}</div>
                ))}
              </div>
              <div style={{ fontSize: 10, color: C.td, marginTop: 8 }}>{spots} spots{teams > 1 ? ` · ${teams} teams` : ''} · You fill 1</div>
            </div>
          </>}

          {/* ── STEP 2: Invite Friends ── */}
          {step === 2 && <>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Invite Your Clique</div>
            <div style={{ fontSize: 12, color: C.ts, marginBottom: 16 }}>{selFriends.length} selected · {Math.max(0, spots - 1 - selFriends.length)} spots remaining</div>
            {FRIENDS.map(f => { const sel = selFriends.includes(f.id); return (
              <div key={f.id} onClick={() => toggleF(f.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', marginBottom: 8, background: sel ? C.ac + '15' : C.cd, border: `1px solid ${sel ? C.ac + '50' : C.bd}`, borderRadius: 14, cursor: 'pointer' }}>
                <Av src={f.photo} size={40} />
                <div style={{ flex: 1 }}><div style={{ fontSize: 13, fontWeight: 600 }}>{f.name}{f.suggested && <span style={{ fontSize: 9, marginLeft: 6, padding: '2px 6px', borderRadius: 6, background: C.ac + '20', color: C.ac }}>Suggested</span>}</div><div style={{ fontSize: 10, color: C.ts }}>{f.totalEvents} events · Level {f.level}</div></div>
                <div style={{ width: 24, height: 24, borderRadius: '50%', border: `2px solid ${sel ? C.ac : C.bd}`, background: sel ? C.ac : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#000', fontWeight: 700 }}>{sel && '✓'}</div>
              </div>
            ); })}
          </>}

          {/* ── STEP 3: FA Search → Go Public → Blocs + Filters ── */}
          {step === 3 && <>
            {/* Summary */}
            <div style={{ background: C.cd, borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
              {hero && <div style={{ height: 70, position: 'relative' }}>
                <img src={hero} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent,rgba(17,17,19,0.9))' }} />
                <div style={{ position: 'absolute', bottom: 6, left: 12, fontSize: 13, fontWeight: 700 }}>{INTEREST_ICONS[interest]} {title || 'Your Event'}</div>
              </div>}
              <div style={{ padding: '8px 14px', fontSize: 11, color: C.ts }}>
                📅 {dateTime || 'TBD'} · 📍 {location || 'TBD'} · {spots} spots · {selFriends.length} invited · {invitedFAs.length} FAs contacted
              </div>
            </div>

            {/* ─── Free Agent Search ─── */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 14 }}>👤</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.yl }}>Find Free Agents</span>
                </div>
                <span style={{ fontSize: 11, color: C.td }}>{matchingFAs.length} for {interest || 'all'}</span>
              </div>
              <div style={{ fontSize: 10, color: C.ts, marginBottom: 10 }}>
                Browse free agents looking for {interest || 'events'}. Send an invite to start the conversation.
              </div>

              <input value={faSearch} onChange={e => setFaSearch(e.target.value)} placeholder="🔍 Search free agents by name..." style={{ ...inp, marginBottom: 10 }} />

              {matchingFAs.length > 0 ? matchingFAs.map(fa => {
                const invited = invitedFAs.includes(fa.id);
                return (
                  <div key={fa.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 8, background: invited ? C.yl + '12' : C.cd, border: `1px solid ${invited ? C.yl + '40' : C.bd}`, borderRadius: 14 }}>
                    <Av src={fa.photo} size={44} ring={C.yl} />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>{fa.name}</span>
                        <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 6, background: C.yl + '20', color: C.yl, fontWeight: 600 }}>{fa.skillLevel}</span>
                      </div>
                      <div style={{ fontSize: 10, color: C.ts }}>{fa.age} · {fa.gender} · {fa.eventsAttended} events · {fa.trophyCount} 🏆</div>
                      <div style={{ fontSize: 10, color: C.ts, marginTop: 2, lineHeight: 1.3 }}>{fa.mission.length > 60 ? fa.mission.slice(0, 60) + '...' : fa.mission}</div>
                      <div style={{ marginTop: 4 }}>{fa.accolades.slice(0, 2).map(a => <Bdg key={a} label={a} />)}</div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); toggleFA(fa.id); }} style={{
                      background: invited ? C.sf : C.yl, color: invited ? C.ts : '#000',
                      border: invited ? `1px solid ${C.bd}` : 'none', borderRadius: 14,
                      padding: '7px 14px', fontSize: 11, fontWeight: 600,
                      cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
                    }}>
                      {invited ? '✓ Sent' : 'Invite'}
                    </button>
                  </div>
                );
              }) : (
                <div style={{ textAlign: 'center', padding: '16px', color: C.td, fontSize: 12, background: C.cd, borderRadius: 12 }}>
                  No free agents found for {interest}{faSearch ? ` matching "${faSearch}"` : ''}
                </div>
              )}
            </div>

            {/* ─── Divider ─── */}
            <div style={{ height: 1, background: C.bd, margin: '8px 0 16px' }} />

            {/* ─── Go Public ─── */}
            <div onClick={() => setIsPublic(!isPublic)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: isPublic ? C.ac + '15' : C.cd, border: `1px solid ${isPublic ? C.ac + '50' : C.bd}`, borderRadius: 14, cursor: 'pointer', marginBottom: 16 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{isPublic ? '✓ Public Event' : 'Go Public?'}</div>
                <div style={{ fontSize: 11, color: C.ts, marginTop: 2 }}>
                  {isPublic ? 'Advertise on Blocs for maximum reach' : 'Broadcast your event to Bloc communities'}
                </div>
              </div>
              <div style={{ width: 44, height: 24, borderRadius: 12, background: isPublic ? C.ac : C.bd, padding: 2, transition: 'all 0.2s' }}>
                <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#fff', transform: isPublic ? 'translateX(20px)' : 'translateX(0)', transition: 'all 0.2s' }} />
              </div>
            </div>

            {/* ─── Bloc Advertising + Filters + Signal ─── */}
            {isPublic && <>
              {/* Signal strength */}
              {selBlocs.length > 0 && (
                <div style={{ padding: '12px 14px', background: C.cd, borderRadius: 14, marginBottom: 14, border: `1px solid ${C.ac}30` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: C.ac }}>📡 Signal Strength</div>
                    <div style={{ fontSize: 11, color: C.ts }}>{signal.filtered} of {signal.total} members</div>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: C.bd, overflow: 'hidden', marginBottom: 6 }}>
                    <div style={{ height: '100%', borderRadius: 4, transition: 'width 0.3s ease', width: `${signal.pct}%`, background: signal.pct > 60 ? C.ac : signal.pct > 30 ? C.yl : C.or }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                    <span style={{ color: C.ts }}>{signal.pct}% of pool can see your event</span>
                    <span style={{ color: C.td }}>{totalEvents} active events</span>
                  </div>
                </div>
              )}

              {/* Bloc selection */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Advertise on Blocs</div>
                <div style={{ fontSize: 10, color: C.ts, marginBottom: 10 }}>Select communities, then tune filters below</div>
                {BLOCS.map(b => { const sel = selBlocs.includes(b.id); return (
                  <div key={b.id} onClick={() => toggleB(b.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 8, background: sel ? C.ac + '15' : C.cd, border: `1px solid ${sel ? C.ac + '50' : C.bd}`, borderRadius: 12, cursor: 'pointer' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}><img src={b.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                    <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{b.icon} {b.name}</div><div style={{ fontSize: 10, color: C.ts }}>{b.memberCount} members · {b.events.length} events</div></div>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${sel ? C.ac : C.bd}`, background: sel ? C.ac : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#000' }}>{sel && '✓'}</div>
                  </div>
                ); })}
              </div>

              {/* Filters */}
              {selBlocs.length > 0 && <>
                <div style={{ height: 1, background: C.bd, margin: '4px 0 16px' }} />
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Filters</div>
                <div style={{ fontSize: 10, color: C.ts, marginBottom: 14 }}>Narrow who sees your event. Signal strength updates live.</div>

                {/* Gender */}
                <div style={{ marginBottom: 14 }}>
                  <span style={lbl}>Gender</span>
                  <div style={{ display: 'flex', gap: 6 }}>{['Any', 'Co-ed', 'Male only', 'Female only'].map(g => (
                    <button key={g} onClick={() => setGenderPref(g)} style={{ padding: '7px 12px', borderRadius: 10, background: genderPref === g ? C.ac : C.sf, color: genderPref === g ? '#000' : C.ts, border: genderPref === g ? 'none' : `1px solid ${C.bd}`, fontSize: 11, fontWeight: genderPref === g ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{g}</button>
                  ))}</div>
                </div>

                {/* Age */}
                <div style={{ marginBottom: 14 }}>
                  <span style={lbl}>Age Range</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input value={ageMin} onChange={e => setAgeMin(e.target.value)} placeholder="Min" style={{ ...inp, width: 80, textAlign: 'center' }} />
                    <span style={{ color: C.td, fontSize: 12 }}>to</span>
                    <input value={ageMax} onChange={e => setAgeMax(e.target.value)} placeholder="Max" style={{ ...inp, width: 80, textAlign: 'center' }} />
                  </div>
                </div>

                {/* Skill level range */}
                <div style={{ marginBottom: 14 }}>
                  <span style={lbl}>Skill Level Range</span>
                  <div style={{ display: 'flex', gap: 4 }}>{LEVELS.map((lv, i) => {
                    const inRange = i >= skillMin && i <= skillMax;
                    return (
                      <button key={lv} onClick={() => {
                        if (i === skillMin && i === skillMax) { setSkillMin(0); setSkillMax(4); }
                        else if (i < skillMin) setSkillMin(i);
                        else if (i > skillMax) setSkillMax(i);
                        else if (i === skillMin) setSkillMin(i + 1);
                        else if (i === skillMax) setSkillMax(i - 1);
                        else { setSkillMin(i); setSkillMax(i); }
                      }} style={{ flex: 1, padding: '8px 4px', borderRadius: 8, background: inRange ? C.ac + '30' : C.sf, color: inRange ? C.ac : C.td, border: `1px solid ${inRange ? C.ac + '60' : C.bd}`, fontSize: 9, fontWeight: inRange ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center' }}>{lv.slice(0, 4)}</button>
                    );
                  })}</div>
                  <div style={{ fontSize: 10, color: C.td, marginTop: 4 }}>Showing: {LEVELS[skillMin]} → {LEVELS[skillMax]}</div>
                </div>

                {/* Summary */}
                <div style={{ padding: '10px 14px', background: C.sf, borderRadius: 12, border: `1px solid ${C.bd}` }}>
                  <div style={{ fontSize: 11, color: C.td, marginBottom: 4 }}>Filter Summary</div>
                  <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.6 }}>
                    👤 {genderPref} · 🎂 {ageMin || '16'}-{ageMax || '65'} · 🎯 {LEVELS[skillMin]}{skillMin !== skillMax ? ` → ${LEVELS[skillMax]}` : ''}
                  </div>
                </div>
              </>}
            </>}
          </>}
        </div>
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: '12px 16px 20px', background: C.sf, borderTop: `1px solid ${C.bd}`, flexShrink: 0 }}>
        <button onClick={() => { if (step < 3) setStep(step + 1); else onDone(); }} disabled={step === 1 && !interest} style={{ width: '100%', padding: 14, background: (step === 1 && !interest) ? C.bd : C.ac, color: '#000', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: (step === 1 && !interest) ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: (step === 1 && !interest) ? 0.5 : 1 }}>
          {step === 1 ? 'Next: Invite Friends →' : step === 2 ? 'Next: Find Players & Publish →' : isPublic ? '🚀 Create Public Event' : '✓ Create Private Event'}
        </button>
      </div>
    </div>
  );
}
