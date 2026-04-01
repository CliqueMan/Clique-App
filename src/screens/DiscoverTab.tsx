import { useState } from 'react';
import { C, INTEREST_ICONS, ACCOLADE_ICONS, ALL_INTERESTS, DISCOVER_EVENTS, FREE_AGENTS, BLOCS, CURRENT_USER } from '../data';
import type { DiscoverEvent, FreeAgent, SkillLevel } from '../data';

const Av = ({ src, size = 40, ring, style }: { src: string; size?: number; ring?: string; style?: React.CSSProperties }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: ring ? `2.5px solid ${ring}` : 'none', padding: ring ? 2 : 0, ...style }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);
const Bdg = ({ label }: { label: string }) => {
  const n = label.replace(/\(.*/, '');
  return <span style={{ background: C.ad, color: C.ac, borderRadius: 12, padding: '3px 10px', fontSize: 11, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3, margin: 2 }}>{ACCOLADE_ICONS[n] || '🏅'} {label}</span>;
};

// ─── Signal Strength Calculator ─────────────────────────────────

function calcSignal(
  selectedBlocIds: number[],
  gender: string,
  ageMin: string,
  ageMax: string,
  skillMin: number,
  skillMax: number,
) {
  const totalMembers = BLOCS.filter(b => selectedBlocIds.includes(b.id)).reduce((s, b) => s + b.memberCount, 0);
  if (totalMembers === 0) return { total: 0, filtered: 0, pct: 100 };

  let factor = 1.0;

  // Gender filter
  if (gender === 'Male only' || gender === 'Female only') factor *= 0.48;
  else if (gender === 'Co-ed') factor *= 0.85;

  // Age filter
  const min = parseInt(ageMin) || 0;
  const max = parseInt(ageMax) || 99;
  if (min > 0 || max < 99) {
    const range = Math.min(max, 65) - Math.max(min, 16);
    const fullRange = 49; // 16-65
    factor *= Math.max(0.1, Math.min(1, range / fullRange));
  }

  // Skill level filter (5 levels total)
  const skillRange = skillMax - skillMin + 1;
  if (skillRange < 5) factor *= skillRange / 5;

  const filtered = Math.round(totalMembers * factor);
  const pct = Math.round((filtered / totalMembers) * 100);
  return { total: totalMembers, filtered, pct };
}

// ─── Create Free Agency Flow ────────────────────────────────────

function CreateFreeAgencyFlow({ onBack, onDone }: { onBack: () => void; onDone: () => void }) {
  const [step, setStep] = useState(1);
  const [interest, setInterest] = useState('');
  const [skillLevel, setSkillLevel] = useState<SkillLevel>('Casual');
  const [mission, setMission] = useState('');
  const [selBlocs, setSelBlocs] = useState<number[]>([]);
  // Filters
  const [genderPref, setGenderPref] = useState('Any');
  const [ageMin, setAgeMin] = useState('');
  const [ageMax, setAgeMax] = useState('');
  const [skillMin, setSkillMin] = useState(0);
  const [skillMax, setSkillMax] = useState(4);
  const [timeFrom, setTimeFrom] = useState('');
  const [timeTo, setTimeTo] = useState('');

  const toggleBloc = (id: number) => setSelBlocs(p => p.includes(id) ? p.filter(b => b !== id) : [...p, id]);
  const levels: SkillLevel[] = ['Beginner', 'Casual', 'Intermediate', 'Competitive', 'Advanced'];
  const inp: React.CSSProperties = { width: '100%', padding: '12px 14px', background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 12, color: C.tx, fontSize: 14, fontFamily: 'inherit', outline: 'none' };
  const lbl: React.CSSProperties = { fontSize: 12, color: C.ts, marginBottom: 6, display: 'block', fontWeight: 500 };
  const signal = calcSignal(selBlocs, genderPref, ageMin, ageMax, skillMin, skillMax);
  const totalEvents = BLOCS.filter(b => selBlocs.includes(b.id)).reduce((s, b) => s + b.events.length, 0);
  const totalFA = BLOCS.filter(b => selBlocs.includes(b.id)).reduce((s, b) => s + b.freeAgents.length, 0);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span onClick={step === 1 ? onBack : () => setStep(step - 1)} style={{ cursor: 'pointer', fontSize: 20 }}>‹</span>
          <div><div style={{ fontSize: 17, fontWeight: 700 }}>Become a Free Agent</div><div style={{ fontSize: 11, color: C.ts }}>Step {step} of 3</div></div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>{[1, 2, 3].map(s => <div key={s} style={{ width: s === step ? 20 : 8, height: 8, borderRadius: 4, background: s <= step ? C.yl : C.bd, transition: 'all 0.2s' }} />)}</div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>

        {/* ── STEP 1: Interest + Skill ── */}
        {step === 1 && <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: C.cd, borderRadius: 14, marginBottom: 16, border: `1px solid ${C.yl}30` }}>
            <Av src={CURRENT_USER.photo} size={48} ring={C.yl} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{CURRENT_USER.name}</div>
              <div style={{ fontSize: 11, color: C.ts }}>{CURRENT_USER.age} · {CURRENT_USER.gender} · {CURRENT_USER.city}</div>
              <div style={{ fontSize: 10, color: C.yl, marginTop: 2 }}>{CURRENT_USER.eventsAttended} events · {CURRENT_USER.trophyCount} 🏆 · {CURRENT_USER.noShows} no-shows</div>
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <span style={lbl}>What interest are you a Free Agent for?</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{ALL_INTERESTS.map(int => (
              <button key={int} onClick={() => setInterest(int)} style={{ padding: '10px 16px', borderRadius: 14, background: interest === int ? C.yl : C.sf, color: interest === int ? '#000' : C.ts, border: interest === int ? 'none' : `1px solid ${C.bd}`, fontSize: 13, fontWeight: interest === int ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{INTEREST_ICONS[int]} {int}</button>
            ))}</div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <span style={lbl}>Your skill level for {interest || 'this interest'}</span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{levels.map(lv => (
              <button key={lv} onClick={() => setSkillLevel(lv)} style={{ padding: '8px 14px', borderRadius: 12, background: skillLevel === lv ? C.ac : C.sf, color: skillLevel === lv ? '#000' : C.ts, border: skillLevel === lv ? 'none' : `1px solid ${C.bd}`, fontSize: 12, fontWeight: skillLevel === lv ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{lv}</button>
            ))}</div>
          </div>
          {interest && <div style={{ padding: '10px 14px', background: C.sf, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: C.ts }}>{INTEREST_ICONS[interest]} {interest} Level</span>
            <div style={{ display: 'flex', gap: 3 }}>{[1, 2, 3, 4, 5].map(n => <div key={n} style={{ width: 10, height: 10, borderRadius: '50%', background: n <= levels.indexOf(skillLevel) + 1 ? C.yl : C.bd }} />)}</div>
          </div>}
        </>}

        {/* ── STEP 2: Mission ── */}
        {step === 2 && <>
          <div style={{ marginBottom: 16 }}>
            <span style={lbl}>Your Free Agent Mission</span>
            <div style={{ fontSize: 10, color: C.td, marginBottom: 8 }}>Tell event planners what you're looking for. Include your availability!</div>
            <textarea value={mission} onChange={e => setMission(e.target.value)} placeholder={`e.g. "Looking for competitive ${interest || 'tennis'} partners. Available weekday evenings and weekends. Down for casual or league play."`} rows={5} style={{ ...inp, resize: 'none' }} />
            <div style={{ fontSize: 10, color: C.td, marginTop: 4, textAlign: 'right' }}>{mission.length}/250</div>
          </div>
          {/* Preview */}
          <div style={{ background: C.cd, borderRadius: 14, padding: 14, border: `1px solid ${C.yl}20` }}>
            <div style={{ fontSize: 11, color: C.td, marginBottom: 8 }}>Preview</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <Av src={CURRENT_USER.photo} size={40} ring={C.yl} />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 13, fontWeight: 600 }}>{CURRENT_USER.name}</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 6, background: C.yl + '20', color: C.yl, fontWeight: 600 }}>{skillLevel}</span></div>
                <div style={{ fontSize: 10, color: C.ts }}>{INTEREST_ICONS[interest]} {interest} · {CURRENT_USER.eventsAttended} events</div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.4 }}>{mission || 'Your mission will appear here...'}</div>
          </div>
        </>}

        {/* ── STEP 3: Blocs + Filters + Signal ── */}
        {step === 3 && <>
          {/* Signal strength bar — sticky at top of scroll */}
          {selBlocs.length > 0 && (
            <div style={{ padding: '12px 14px', background: C.cd, borderRadius: 14, marginBottom: 14, border: `1px solid ${C.yl}30` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.yl }}>📡 Signal Strength</div>
                <div style={{ fontSize: 11, color: C.ts }}>{signal.filtered} of {signal.total} members</div>
              </div>
              {/* Progress bar */}
              <div style={{ height: 8, borderRadius: 4, background: C.bd, overflow: 'hidden', marginBottom: 6 }}>
                <div style={{
                  height: '100%', borderRadius: 4, transition: 'width 0.3s ease',
                  width: `${signal.pct}%`,
                  background: signal.pct > 60 ? C.ac : signal.pct > 30 ? C.yl : C.or,
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10 }}>
                <span style={{ color: C.ts }}>{signal.pct}% of pool can see you</span>
                <span style={{ color: C.td }}>{totalEvents} events · {totalFA} FAs</span>
              </div>
            </div>
          )}

          {/* Bloc selection */}
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Advertise on Blocs</div>
            <div style={{ fontSize: 10, color: C.ts, marginBottom: 10 }}>Select communities, then tune your filters below</div>
            {BLOCS.map(b => { const sel = selBlocs.includes(b.id); return (
              <div key={b.id} onClick={() => toggleBloc(b.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', marginBottom: 8, background: sel ? C.yl + '15' : C.cd, border: `1px solid ${sel ? C.yl + '50' : C.bd}`, borderRadius: 12, cursor: 'pointer' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}><img src={b.bannerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{b.icon} {b.name}</div><div style={{ fontSize: 10, color: C.ts }}>{b.memberCount} members · {b.events.length} events</div></div>
                <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${sel ? C.yl : C.bd}`, background: sel ? C.yl : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#000' }}>{sel && '✓'}</div>
              </div>
            ); })}
          </div>

          {/* Filters — only shown after at least one bloc selected */}
          {selBlocs.length > 0 && <>
            <div style={{ height: 1, background: C.bd, margin: '4px 0 16px' }} />
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>Filters</div>
            <div style={{ fontSize: 10, color: C.ts, marginBottom: 14 }}>Narrow who can see your Free Agent listing. Watch the signal strength change above.</div>

            {/* Gender */}
            <div style={{ marginBottom: 14 }}>
              <span style={lbl}>Gender</span>
              <div style={{ display: 'flex', gap: 6 }}>{['Any', 'Co-ed', 'Male only', 'Female only'].map(g => (
                <button key={g} onClick={() => setGenderPref(g)} style={{ padding: '7px 12px', borderRadius: 10, background: genderPref === g ? C.ac : C.sf, color: genderPref === g ? '#000' : C.ts, border: genderPref === g ? 'none' : `1px solid ${C.bd}`, fontSize: 11, fontWeight: genderPref === g ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit' }}>{g}</button>
              ))}</div>
            </div>

            {/* Age range */}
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
              <div style={{ display: 'flex', gap: 4 }}>{levels.map((lv, i) => {
                const inRange = i >= skillMin && i <= skillMax;
                return (
                  <button key={lv} onClick={() => {
                    if (i === skillMin && i === skillMax) { setSkillMin(0); setSkillMax(4); }
                    else if (i < skillMin) setSkillMin(i);
                    else if (i > skillMax) setSkillMax(i);
                    else if (i === skillMin) setSkillMin(i + 1);
                    else if (i === skillMax) setSkillMax(i - 1);
                    else { setSkillMin(i); setSkillMax(i); }
                  }} style={{
                    flex: 1, padding: '8px 4px', borderRadius: 8,
                    background: inRange ? C.ac + '30' : C.sf,
                    color: inRange ? C.ac : C.td,
                    border: `1px solid ${inRange ? C.ac + '60' : C.bd}`,
                    fontSize: 9, fontWeight: inRange ? 600 : 400,
                    cursor: 'pointer', fontFamily: 'inherit',
                    textAlign: 'center',
                  }}>{lv.slice(0, 4)}</button>
                );
              })}</div>
              <div style={{ fontSize: 10, color: C.td, marginTop: 4 }}>
                Showing: {levels[skillMin]} → {levels[skillMax]}
              </div>
            </div>

            {/* Time range */}
            <div style={{ marginBottom: 14 }}>
              <span style={lbl}>Availability Window</span>
              <div style={{ fontSize: 10, color: C.td, marginBottom: 8 }}>Event planners outside this window won't be able to invite you</div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: C.td, marginBottom: 3 }}>From</div>
                  <input value={timeFrom} onChange={e => setTimeFrom(e.target.value)} placeholder="e.g. 5pm" style={inp} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 10, color: C.td, marginBottom: 3 }}>To</div>
                  <input value={timeTo} onChange={e => setTimeTo(e.target.value)} placeholder="e.g. 10pm" style={inp} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                {['Weekday evenings', 'Weekends', 'Mornings', 'Anytime'].map(q => (
                  <button key={q} onClick={() => {
                    if (q === 'Weekday evenings') { setTimeFrom('5pm'); setTimeTo('10pm'); }
                    else if (q === 'Weekends') { setTimeFrom('8am'); setTimeTo('10pm'); }
                    else if (q === 'Mornings') { setTimeFrom('6am'); setTimeTo('12pm'); }
                    else { setTimeFrom(''); setTimeTo(''); }
                  }} style={{ padding: '5px 10px', borderRadius: 8, background: C.sf, border: `1px solid ${C.bd}`, fontSize: 10, color: C.ts, cursor: 'pointer', fontFamily: 'inherit' }}>{q}</button>
                ))}
              </div>
            </div>

            {/* Filter summary */}
            <div style={{ padding: '10px 14px', background: C.sf, borderRadius: 12, border: `1px solid ${C.bd}` }}>
              <div style={{ fontSize: 11, color: C.td, marginBottom: 6 }}>Filter Summary</div>
              <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.6 }}>
                {genderPref !== 'Any' ? `👤 ${genderPref}` : '👤 Any gender'}
                {' · '}
                {ageMin || ageMax ? `🎂 ${ageMin || '16'}-${ageMax || '65'}` : '🎂 All ages'}
                {' · '}
                🎯 {levels[skillMin]}{skillMin !== skillMax ? ` → ${levels[skillMax]}` : ''}
                {(timeFrom || timeTo) && <><br />⏰ {timeFrom || '?'} - {timeTo || '?'}</>}
              </div>
            </div>
          </>}
        </>}
      </div>

      {/* Bottom CTA */}
      <div style={{ padding: '12px 16px 20px', background: C.sf, borderTop: `1px solid ${C.bd}` }}>
        <button onClick={() => { if (step < 3) setStep(step + 1); else onDone(); }} disabled={step === 1 && !interest} style={{ width: '100%', padding: 14, background: (step === 1 && !interest) ? C.bd : C.yl, color: '#000', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 700, cursor: (step === 1 && !interest) ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: (step === 1 && !interest) ? 0.5 : 1 }}>
          {step === 1 ? 'Next: Write Your Mission →' : step === 2 ? 'Next: Blocs & Filters →' : `👤 Go Free Agent for ${interest}`}
        </button>
      </div>
    </div>
  );
}

// ─── Event Card ─────────────────────────────────────────────────

function EvCard({ ev, onTap }: { ev: DiscoverEvent; onTap: () => void }) {
  const icon = INTEREST_ICONS[ev.interest] || '🎯';
  const left = ev.totalSpots - ev.filledSpots;
  return (
    <div onClick={onTap} style={{ margin: '0 16px 14px', borderRadius: 16, overflow: 'hidden', background: C.cd, cursor: 'pointer' }}>
      <div style={{ height: 120, position: 'relative' }}>
        <img src={ev.heroImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.9 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 30%,rgba(17,17,19,0.85))' }} />
        {ev.isHot && <div style={{ position: 'absolute', top: 8, left: 10, background: C.or + '30', border: `1px solid ${C.or}60`, borderRadius: 8, padding: '2px 8px', fontSize: 9, fontWeight: 600, color: C.or }}>🔥 HOT</div>}
        <div style={{ position: 'absolute', top: 8, right: 10, background: 'rgba(0,0,0,0.6)', borderRadius: 8, padding: '3px 8px', fontSize: 10, color: C.ts }}>{left} spot{left !== 1 && 's'} left</div>
        <div style={{ position: 'absolute', bottom: 10, left: 12 }}><div style={{ fontSize: 16, fontWeight: 700 }}>{icon} {ev.title}</div><div style={{ fontSize: 11, color: C.ts }}>📅 {ev.dateLabel} · 📍 {ev.location}</div></div>
      </div>
      <div style={{ padding: '10px 14px 12px' }}>
        <div style={{ fontSize: 12, color: C.ts, lineHeight: 1.4, marginBottom: 10 }}>{ev.mission}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', background: C.sf, borderRadius: 12, marginBottom: 8 }}>
          <Av src={ev.plannerPhoto} size={36} ring={C.ac} />
          <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600 }}>{ev.plannerName}</div><div style={{ fontSize: 10, color: C.ts }}>{ev.planner.eventsAttended} events · {ev.planner.trophyCount} 🏆 · {ev.planner.noShows === 0 ? '✅ NS: 0' : `⚠️ NS: ${ev.planner.noShows}`}</div></div>
          <span style={{ fontSize: 9, padding: '3px 8px', borderRadius: 8, background: C.ac + '20', color: C.ac, fontWeight: 600 }}>{ev.planner.skillLevel}</span>
        </div>
        {(ev.mutualBlocs.length > 0 || ev.mutualFriends.length > 0) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', background: C.ac + '10', borderRadius: 10, border: `1px solid ${C.ac}20` }}>
            <span style={{ fontSize: 12 }}>🤝</span>
            <div style={{ fontSize: 10, color: C.ac, flex: 1 }}>{ev.mutualBlocs.length > 0 && <span>Bloc: {ev.mutualBlocs.join(', ')}</span>}{ev.mutualBlocs.length > 0 && ev.mutualFriends.length > 0 && ' · '}{ev.mutualFriends.length > 0 && <span>{ev.mutualFriends.map(f => f.name.split(' ')[0]).join(', ')}</span>}</div>
            {ev.mutualFriends.length > 0 && <div style={{ display: 'flex' }}>{ev.mutualFriends.slice(0, 3).map((f, i) => <div key={i} style={{ marginLeft: i > 0 ? -6 : 0 }}><Av src={f.photo} size={20} /></div>)}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Planner Detail ─────────────────────────────────────────────

function PlannerDetail({ ev, onBack }: { ev: DiscoverEvent; onBack: () => void }) {
  const icon = INTEREST_ICONS[ev.interest] || '🎯';
  return (
    <div style={{ flex: 1, overflowY: 'auto', background: C.bg }}>
      <div style={{ height: 180, position: 'relative' }}>
        <img src={ev.heroImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 30%,rgba(17,17,19,0.95))' }} />
        <button onClick={onBack} style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.tx, fontSize: 18 }}>‹</button>
        <div style={{ position: 'absolute', bottom: 14, left: 16 }}><div style={{ fontSize: 18, fontWeight: 700 }}>{icon} {ev.title}</div><div style={{ fontSize: 11, color: C.ts }}>📅 {ev.dateLabel} · 📍 {ev.location}</div></div>
      </div>
      <div style={{ padding: 16, textAlign: 'center', borderBottom: `1px solid ${C.bd}` }}>
        <Av src={ev.plannerPhoto} size={72} ring={C.ac} style={{ margin: '0 auto 8px' }} />
        <div style={{ fontSize: 18, fontWeight: 700 }}>{ev.plannerName}</div>
        <div style={{ fontSize: 12, color: C.ts, marginTop: 2 }}>{ev.planner.age} · {ev.planner.gender} · {ev.planner.skillLevel}</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 14 }}>
          {[{ v: ev.planner.eventsAttended, l: 'Events' }, { v: ev.planner.trophyCount, l: '🏆' }, { v: ev.planner.noShows, l: 'No Shows' }].map(s => (
            <div key={s.l} style={{ textAlign: 'center' }}><div style={{ fontSize: 20, fontWeight: 700, color: s.l === 'No Shows' && s.v > 0 ? C.rd : C.ac }}>{s.v}</div><div style={{ fontSize: 9, color: C.ts, marginTop: 1 }}>{s.l}</div></div>
          ))}
        </div>
      </div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>About</div><div style={{ fontSize: 13, color: C.ts, lineHeight: 1.5 }}>{ev.planner.bio}</div></div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Mission</div><div style={{ fontSize: 13, color: C.ts, lineHeight: 1.5 }}>{ev.mission}</div></div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Accolades</div><div>{ev.planner.accolades.map(a => <Bdg key={a} label={a} />)}</div></div>
      <div style={{ padding: '14px 16px 24px', display: 'flex', gap: 10 }}>
        <button style={{ flex: 1, padding: 12, border: `1px solid ${C.bd}`, background: C.sf, color: C.tx, borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Message</button>
        <button style={{ flex: 1, padding: 12, border: 'none', background: C.ac, color: '#000', borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>✓ Start Dialog</button>
      </div>
    </div>
  );
}

// ─── Free Agent Card ────────────────────────────────────────────

function FACard({ fa }: { fa: FreeAgent }) {
  return (
    <div style={{ margin: '0 16px 10px', background: C.cd, borderRadius: 14, padding: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Av src={fa.photo} size={48} ring={C.yl} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 14, fontWeight: 600 }}>{fa.name}</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 6, background: C.yl + '20', color: C.yl, fontWeight: 600 }}>{fa.skillLevel}</span></div>
          <div style={{ fontSize: 11, color: C.ts }}>{fa.age} · {fa.gender} · {INTEREST_ICONS[fa.interest]} {fa.interest}</div>
          <div style={{ fontSize: 10, color: C.ac, marginTop: 2 }}>{fa.eventsAttended} events · {fa.trophyCount} 🏆</div>
        </div>
      </div>
      <div style={{ fontSize: 12, color: C.ts, marginTop: 8, lineHeight: 1.4 }}>{fa.mission}</div>
      <div style={{ marginTop: 8 }}>{fa.accolades.slice(0, 3).map(a => <Bdg key={a} label={a} />)}</div>
    </div>
  );
}

// ─── Section Header ─────────────────────────────────────────────

function SectionLabel({ icon, label, count, color }: { icon: string; label: string; count: number; color: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px 6px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 14 }}>{icon}</span><span style={{ fontSize: 13, fontWeight: 700, color }}>{label}</span></div>
      <span style={{ fontSize: 11, color: C.td }}>{count} available</span>
    </div>
  );
}

// ─── Main DiscoverTab ───────────────────────────────────────────

export default function DiscoverTab({ startFA }: { startFA?: boolean }) {
  const [filter, setFilter] = useState('all');
  const [selEvent, setSelEvent] = useState<DiscoverEvent | null>(null);
  const [showFA, setShowFA] = useState(startFA || false);

  if (showFA) return <CreateFreeAgencyFlow onBack={() => setShowFA(false)} onDone={() => setShowFA(false)} />;
  if (selEvent) return <PlannerDetail ev={selEvent} onBack={() => setSelEvent(null)} />;

  const fEvts = filter === 'all' ? DISCOVER_EVENTS : DISCOVER_EVENTS.filter(e => e.interest === filter);
  const fAgents = filter === 'all' ? FREE_AGENTS : FREE_AGENTS.filter(a => a.interest === filter);
  const hotFirst = [...fEvts].sort((a, b) => (b.isHot ? 1 : 0) - (a.isHot ? 1 : 0));

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx }}>
      <div style={{ padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>Discover</div><div style={{ fontSize: 11, color: C.ts }}>Find events and meet new people</div>
      </div>
      <div style={{ padding: '10px 16px', overflowX: 'auto', whiteSpace: 'nowrap', display: 'flex', gap: 6, borderBottom: `1px solid ${C.bd}` }}>
        <span onClick={() => setFilter('all')} style={{ padding: '6px 14px', borderRadius: 16, fontSize: 12, fontWeight: filter === 'all' ? 600 : 400, background: filter === 'all' ? C.ac : C.sf, color: filter === 'all' ? '#000' : C.ts, cursor: 'pointer', border: `1px solid ${filter === 'all' ? C.ac : C.bd}`, display: 'inline-block' }}>All</span>
        {ALL_INTERESTS.slice(0, 8).map(int => (
          <span key={int} onClick={() => setFilter(int)} style={{ padding: '6px 14px', borderRadius: 16, fontSize: 12, fontWeight: filter === int ? 600 : 400, background: filter === int ? C.ac : C.sf, color: filter === int ? '#000' : C.ts, cursor: 'pointer', border: `1px solid ${filter === int ? C.ac : C.bd}`, whiteSpace: 'nowrap', display: 'inline-block' }}>{INTEREST_ICONS[int]} {int}</span>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 24 }}>
        <SectionLabel icon="📅" label="Open Events" count={hotFirst.length} color={C.ac} />
        {hotFirst.length > 0 ? hotFirst.map(ev => <EvCard key={ev.id} ev={ev} onTap={() => setSelEvent(ev)} />) : <div style={{ textAlign: 'center', padding: '20px 16px', color: C.td, fontSize: 12 }}>No open events{filter !== 'all' ? ` for ${filter}` : ''} right now</div>}

        <div onClick={() => setShowFA(true)} style={{ margin: '8px 16px 14px', padding: 16, borderRadius: 16, cursor: 'pointer', background: `linear-gradient(135deg,${C.yl}18,${C.yl}08)`, border: `1px solid ${C.yl}40` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: '50%', flexShrink: 0, background: C.yl + '20', border: `2px solid ${C.yl}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>👤</div>
            <div style={{ flex: 1 }}><div style={{ fontSize: 14, fontWeight: 700, color: C.yl }}>Become a Free Agent</div><div style={{ fontSize: 11, color: C.ts, marginTop: 2, lineHeight: 1.3 }}>Can't find what you're looking for? List yourself and let planners come to you.</div></div>
            <span style={{ fontSize: 18, color: C.yl }}>→</span>
          </div>
        </div>

        <SectionLabel icon="👤" label="Free Agents" count={fAgents.length} color={C.yl} />
        {fAgents.length > 0 && <div style={{ fontSize: 11, color: C.td, padding: '0 16px 8px' }}>Players looking for {filter === 'all' ? 'events' : `${filter} events`}</div>}
        {fAgents.length > 0 ? fAgents.map(fa => <FACard key={fa.id} fa={fa} />) : <div style={{ textAlign: 'center', padding: '20px 16px', color: C.td, fontSize: 12 }}>No free agents{filter !== 'all' ? ` for ${filter}` : ''} right now</div>}
      </div>
    </div>
  );
}
