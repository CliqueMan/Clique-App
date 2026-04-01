import { useState, useRef } from 'react';
import { C, INTEREST_ICONS, INTEREST_HERO, EVENTS, PAST_EVENTS, STORIES, CURRENT_USER, BLOCS } from '../data';
import type { CliqEvent, Story, Attendee } from '../data';

const SC: Record<string, string> = { attending: '#34d399', declined: '#ef4444', pending: '#5a5a64', waitlist: '#f97316' };
const Av = ({ src, size = 40, ring, style }: { src: string; size?: number; ring?: string; style?: React.CSSProperties }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', flexShrink: 0, border: ring ? `2.5px solid ${ring}` : 'none', padding: ring ? 2 : 0, ...style }}>
    <img src={src} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
  </div>
);

// ─── Story event data (for fullscreen overlays) ─────────────────

const STORY_EVENTS: Record<string, { title: string; interest: string; mission: string; dateLabel: string; location: string; spots: string; plannerName: string; plannerPhoto: string; plannerStats: string }> = {
  'i1': { title: 'Beach Volleyball', interest: 'Volleyball', mission: '6v6 beach volleyball at the sand courts. All levels welcome, just bring energy and water!', dateLabel: 'Tomorrow 3pm', location: 'BSU Sand Courts', spots: '7/12', plannerName: 'Ron Mexico', plannerPhoto: CURRENT_USER.photo, plannerStats: '5 events · Casual' },
  'i2': { title: "Norman's Spikeball #38", interest: 'Spikeball', mission: 'Daily spikeball at the quad. First come first served, fast rounds!', dateLabel: 'Today 1pm', location: 'BSU Campus Quad', spots: '2/4', plannerName: 'Norman B.', plannerPhoto: CURRENT_USER.photo, plannerStats: '37 events · Competitive' },
  'i3': { title: "Kevin's Tennis Doubles", interest: 'Tennis', mission: 'Looking for a fourth for doubles. Casual level, just want to rally and have fun.', dateLabel: 'Friday 4pm', location: 'BSU Tennis Courts', spots: '3/4', plannerName: 'Kevin Power', plannerPhoto: CURRENT_USER.photo, plannerStats: '6 events · Casual' },
};

// ─── Fullscreen Story Overlay ───────────────────────────────────

function FullscreenStory({ stories, startIndex, onClose }: {
  stories: Story[]; startIndex: number; onClose: () => void;
}) {
  const [storyIdx, setStoryIdx] = useState(startIndex);
  const [subIdx, setSubIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const story = stories[storyIdx];
  if (!story) { onClose(); return null; }

  const isBloc = story.type === 'bloc';
  const bloc = isBloc ? BLOCS.find(b => b.name.startsWith(story.blocName || '')) : null;
  const blocEvents = bloc?.events || [];
  const totalSubs = isBloc ? Math.max(blocEvents.length, 1) : 1;

  const goNext = () => {
    if (isBloc && subIdx < totalSubs - 1) { setSubIdx(subIdx + 1); return; }
    if (storyIdx < stories.length - 1) { setStoryIdx(storyIdx + 1); setSubIdx(0); }
    else onClose();
  };
  const goPrev = () => {
    if (subIdx > 0) { setSubIdx(subIdx - 1); return; }
    if (storyIdx > 0) { setStoryIdx(storyIdx - 1); setSubIdx(0); }
  };

  const handleTap = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.3) goPrev();
    else goNext();
  };

  // Determine content
  const storyEvent = !isBloc ? STORY_EVENTS[story.id] : null;
  const currentBlocEvent = isBloc && blocEvents[subIdx] ? blocEvents[subIdx] : null;
  const heroImg = isBloc
    ? (currentBlocEvent ? INTEREST_HERO[currentBlocEvent.interest] || '' : bloc?.bannerImage || '')
    : (storyEvent ? INTEREST_HERO[storyEvent.interest] || '' : '');
  const icon = isBloc
    ? (currentBlocEvent ? INTEREST_ICONS[currentBlocEvent.interest] || '🎯' : story.blocIcon || '')
    : INTEREST_ICONS[story.eventInterest || ''] || '🎯';

  return (
    <div ref={containerRef} onClick={handleTap} style={{
      position: 'absolute', inset: 0, zIndex: 100,
      background: '#000', display: 'flex', flexDirection: 'column',
    }}>
      {/* Hero background */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {heroImg && <img src={heroImg} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.95) 100%)' }} />
      </div>

      {/* Progress bar */}
      <div style={{ position: 'absolute', top: 8, left: 16, right: 16, display: 'flex', gap: 3, zIndex: 30 }}>
        {Array.from({ length: totalSubs }).map((_, i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= subIdx ? '#fff' : 'rgba(255,255,255,0.3)' }} />
        ))}
      </div>

      {/* Header */}
      <div style={{ position: 'relative', zIndex: 20, display: 'flex', alignItems: 'center', gap: 10, padding: '24px 16px 10px' }}>
        {isBloc ? (
          <div style={{ width: 36, height: 36, borderRadius: 10, background: C.cd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, border: `2px solid ${C.ac}` }}>{story.blocIcon}</div>
        ) : (
          story.fromPhoto && <Av src={story.fromPhoto} size={36} ring={C.ac} />
        )}
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{isBloc ? story.blocName : story.fromName}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>
            {isBloc ? `${blocEvents.length} events · ${bloc?.memberCount || 0} members` : `invited you · ${story.eventTimeLeft}`}
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onClose(); }} style={{
          background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%',
          width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#fff', fontSize: 16,
        }}>✕</button>
      </div>

      {/* Content */}
      <div style={{ position: 'relative', zIndex: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 20px' }}>

        {/* Invite Story */}
        {!isBloc && storyEvent && (
          <div>
            <div style={{ fontSize: 42, marginBottom: 12 }}>{icon}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#fff', lineHeight: 1.2, marginBottom: 8 }}>{storyEvent.title}</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 1.5, marginBottom: 20 }}>{storyEvent.mission}</div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              {[['📅', storyEvent.dateLabel], ['📍', storyEvent.location], ['👥', storyEvent.spots]].map(([ic, val]) => (
                <div key={ic as string} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 12px' }}>
                  <div style={{ fontSize: 14, marginBottom: 2 }}>{ic}</div>
                  <div style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Planner */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.08)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)' }}>
              {story.fromPhoto && <Av src={story.fromPhoto} size={40} ring={C.ac} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{storyEvent.plannerName}</div>
                <div style={{ fontSize: 11, color: C.ac }}>{storyEvent.plannerStats}</div>
              </div>
              <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>›</span>
            </div>
          </div>
        )}

        {/* Bloc Story */}
        {isBloc && currentBlocEvent && (
          <div>
            <div style={{ fontSize: 42, marginBottom: 12 }}>{icon}</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: '#fff', lineHeight: 1.2, marginBottom: 8 }}>{currentBlocEvent.title}</div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.7)', lineHeight: 1.5, marginBottom: 20 }}>{currentBlocEvent.mission}</div>

            <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
              {[['📅', currentBlocEvent.dateLabel], ['👥', `${currentBlocEvent.filledSpots}/${currentBlocEvent.totalSpots}`], ['⏰', currentBlocEvent.timeLeft]].map(([ic, val]) => (
                <div key={ic as string} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 12px' }}>
                  <div style={{ fontSize: 14, marginBottom: 2 }}>{ic}</div>
                  <div style={{ fontSize: 11, color: '#fff', fontWeight: 500 }}>{val}</div>
                </div>
              ))}
            </div>

            {/* Planner */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'rgba(255,255,255,0.08)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.1)' }}>
              <Av src={currentBlocEvent.plannerPhoto} size={40} ring={C.ac} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{currentBlocEvent.plannerName}</div>
                <div style={{ fontSize: 11, color: C.ac }}>Event Planner</div>
              </div>
              <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>›</span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom actions */}
      <div style={{ position: 'relative', zIndex: 20, padding: '16px 20px 24px', display: 'flex', gap: 10 }}>
        <button onClick={(e) => { e.stopPropagation(); }} style={{
          flex: 1, padding: 14, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.08)',
          color: '#fff', borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
        }}>Message</button>
        <button onClick={(e) => { e.stopPropagation(); }} style={{
          flex: 1, padding: 14, border: 'none', background: C.ac, color: '#000',
          borderRadius: 14, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
        }}>{isBloc ? 'Join Event' : '✓ Start Dialog'}</button>
      </div>

      {/* Tap zones hint */}
      <div style={{ position: 'absolute', bottom: 80, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', padding: '0 20px', zIndex: 10, pointerEvents: 'none' }}>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.15)' }}>‹ tap</span>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.15)' }}>tap ›</span>
      </div>
    </div>
  );
}

// ─── Stories Ribbon ─────────────────────────────────────────────

function StoriesRibbon({ stories, onCreateEvent, onStoryTap }: {
  stories: Story[]; onCreateEvent: () => void; onStoryTap: (index: number) => void;
}) {
  return (
    <>
      <style>{`.stories-scroll::-webkit-scrollbar { display: none; }`}</style>
      <div className="stories-scroll" style={{
        padding: '12px 16px', display: 'flex', gap: 16,
        overflowX: 'auto', overflowY: 'hidden', scrollbarWidth: 'none',
        borderBottom: `1px solid ${C.bd}`,
      }}>
        {/* Plan Event */}
        <div onClick={onCreateEvent} style={{ cursor: 'pointer', textAlign: 'center', flexShrink: 0 }}>
          <div style={{ width: 68, height: 68, borderRadius: '50%', position: 'relative' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: `2px solid ${C.ac}` }}>
              <img src={CURRENT_USER.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
            <div style={{ position: 'absolute', bottom: -2, right: -2, width: 22, height: 22, borderRadius: '50%', background: C.ac, border: `2.5px solid ${C.bg}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#000' }}>+</div>
          </div>
          <div style={{ fontSize: 10, color: C.ac, marginTop: 5, maxWidth: 68, fontWeight: 600 }}>Plan Event</div>
        </div>

        {/* Stories */}
        {stories.map((s, i) => {
          const isInvite = s.type === 'invite';
          return (
            <div key={s.id} onClick={() => onStoryTap(i)} style={{ cursor: 'pointer', textAlign: 'center', flexShrink: 0 }}>
              <div style={{ width: 68, height: 68, borderRadius: isInvite ? '50%' : 18, padding: 3, background: s.unread ? 'linear-gradient(135deg, #34d399, #059669, #34d399)' : `linear-gradient(135deg, ${C.bd}, ${C.td})` }}>
                <div style={{ width: '100%', height: '100%', borderRadius: isInvite ? '50%' : 15, overflow: 'hidden', border: `3px solid ${C.bg}` }}>
                  {isInvite && s.fromPhoto ? (
                    <img src={s.fromPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: C.cd, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>{s.blocIcon}</div>
                  )}
                </div>
              </div>
              <div style={{ fontSize: 10, color: s.unread ? C.tx : C.td, marginTop: 5, maxWidth: 68, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: s.unread ? 600 : 400 }}>
                {isInvite ? s.fromName?.split(' ')[0] : s.blocName}
              </div>
              <div style={{ fontSize: 9, color: isInvite ? C.ac : C.ts, marginTop: 1 }}>
                {isInvite ? `${INTEREST_ICONS[s.eventInterest || ''] || ''} ${s.eventTimeLeft}` : `${s.eventCount} event${(s.eventCount || 0) !== 1 ? 's' : ''}`}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ─── Attendee Dots ──────────────────────────────────────────────

function AttendeeDots({ attendees, max = 5 }: { attendees: Attendee[]; max?: number }) {
  const shown = attendees.slice(0, max);
  const extra = attendees.length - max;
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      {shown.map((a, i) => <div key={a.id} style={{ marginLeft: i > 0 ? -8 : 0, zIndex: max - i }}><Av src={a.photo} size={28} ring={SC[a.status] || C.td} /></div>)}
      {extra > 0 && <div style={{ marginLeft: -6, width: 28, height: 28, borderRadius: '50%', background: C.cd, border: `2px solid ${C.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, color: C.ts, zIndex: 0 }}>+{extra}</div>}
    </div>
  );
}

// ─── Event Card ─────────────────────────────────────────────────

function EventCard({ ev, onClick }: { ev: CliqEvent; onClick: () => void }) {
  const icon = INTEREST_ICONS[ev.interest] || '🎯';
  const all: Attendee[] = [...(ev.isOwnEvent ? [{ id: CURRENT_USER.id, name: CURRENT_USER.name, photo: CURRENT_USER.photo, status: 'attending' as const }] : []), ...ev.clique];
  const sc = ev.filledSpots >= ev.totalSpots ? C.ac : ev.filledSpots >= ev.totalSpots - 1 ? C.or : C.tx;
  return (
    <div onClick={onClick} style={{ margin: '0 16px 12px', borderRadius: 16, overflow: 'hidden', background: C.cd, cursor: 'pointer', opacity: ev.isPast ? 0.6 : 1 }}>
      <div style={{ height: 100, position: 'relative', overflow: 'hidden', background: ev.gradient }}>
        <img src={ev.heroImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }} />
        <div style={{ position: 'absolute', bottom: 8, left: 10, display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.7)', borderRadius: 20, padding: '3px 10px 3px 3px' }}>
          <Av src={ev.plannerPhoto} size={22} />
          <span style={{ fontSize: 10, color: C.tx, fontWeight: 500 }}>{ev.isOwnEvent ? 'You' : ev.plannerName}</span>
        </div>
        {ev.visibility === 'public' && <div style={{ position: 'absolute', top: 8, right: 10, background: C.ac + '30', border: `1px solid ${C.ac}60`, borderRadius: 8, padding: '2px 8px', fontSize: 9, fontWeight: 600, color: C.ac }}>PUBLIC</div>}
        <div style={{ position: 'absolute', top: 8, left: 10, background: 'rgba(0,0,0,0.7)', borderRadius: 8, padding: '2px 8px', fontSize: 9, color: C.ts, fontWeight: 500 }}>{ev.timeLeft}</div>
      </div>
      <div style={{ padding: '10px 14px 12px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 6 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}><span style={{ fontSize: 16 }}>{icon}</span><span style={{ fontSize: 15, fontWeight: 700 }}>{ev.title}</span></div>
            <div style={{ fontSize: 11, color: C.ts, lineHeight: 1.3 }}>{ev.mission.length > 70 ? ev.mission.slice(0, 70) + '...' : ev.mission}</div>
          </div>
          <div style={{ textAlign: 'center', marginLeft: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: sc }}>{ev.isPast ? '✓' : `${ev.filledSpots}/${ev.totalSpots}`}</div>
            <div style={{ fontSize: 9, color: C.td }}>{ev.isPast ? 'Done' : 'spots'}</div>
          </div>
        </div>
        <div style={{ fontSize: 11, color: C.td, marginBottom: 8, display: 'flex', gap: 10 }}>
          <span>📅 {ev.dateLabel}</span><span>📍 {ev.location.split(' ').slice(0, 3).join(' ')}</span>
        </div>
        {!ev.isPast && all.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <AttendeeDots attendees={all} max={6} />
            {ev.freeAgentCount > 0 && <div style={{ fontSize: 10, color: C.yl, fontWeight: 600 }}>👤 {ev.freeAgentCount} FA{ev.freeAgentCount !== 1 && 's'}</div>}
          </div>
        )}
        {!ev.isPast && ev.lastMessage && (
          <div style={{ marginTop: 8, padding: '6px 10px', background: C.sf, borderRadius: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Av src={ev.lastMessage.photo} size={20} />
            <div style={{ fontSize: 10, color: C.ts, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <span style={{ fontWeight: 600, color: C.tx }}>{ev.lastMessage.name.split(' ')[0]}: </span>{ev.lastMessage.text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Event Detail ───────────────────────────────────────────────

function EventDetail({ ev, onBack }: { ev: CliqEvent; onBack: () => void }) {
  const icon = INTEREST_ICONS[ev.interest] || '🎯';
  const all: Attendee[] = [...(ev.isOwnEvent ? [{ id: CURRENT_USER.id, name: CURRENT_USER.name, photo: CURRENT_USER.photo, status: 'attending' as const, isPlanner: true }] : []), ...ev.clique];
  const open = ev.totalSpots - ev.filledSpots;
  return (
    <div style={{ flex: 1, overflowY: 'auto', background: C.bg }}>
      <div style={{ height: 200, position: 'relative' }}>
        <img src={ev.heroImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(transparent 40%,rgba(17,17,19,0.95))' }} />
        <button onClick={onBack} style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: C.tx, fontSize: 18 }}>‹</button>
        <div style={{ position: 'absolute', bottom: 14, left: 16, right: 16 }}>
          <div style={{ fontSize: 10, color: C.ts, marginBottom: 2 }}>📅 {ev.dateLabel}</div>
          <div style={{ fontSize: 20, fontWeight: 700 }}>{icon} {ev.title}</div>
        </div>
      </div>
      <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Av src={ev.plannerPhoto} size={36} ring={C.ac} />
          <div><div style={{ fontSize: 13, fontWeight: 600 }}>Planned by {ev.isOwnEvent ? 'You' : ev.plannerName}</div><div style={{ fontSize: 11, color: C.ts }}>Event Planner</div></div>
        </div>
        {ev.visibility === 'public' && <span style={{ background: C.ac + '20', border: `1px solid ${C.ac}50`, borderRadius: 8, padding: '4px 10px', fontSize: 10, fontWeight: 600, color: C.ac }}>PUBLIC</span>}
      </div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Event Rules</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {[['📍 Location', ev.location], ['⏰ Join by', ev.joinByTime || 'Anytime'], ['🔄 No-fault drop', ev.noFaultDrop || 'N/A'], ['📢 Ad cutoff', ev.adCutoff || 'N/A']].map(([l, v]) => (
            <div key={l as string} style={{ background: C.sf, borderRadius: 10, padding: '8px 10px' }}><div style={{ fontSize: 9, color: C.td, marginBottom: 2 }}>{l}</div><div style={{ fontSize: 12, fontWeight: 500 }}>{v}</div></div>
          ))}
        </div>
      </div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Mission</div><div style={{ fontSize: 13, color: C.ts, lineHeight: 1.5 }}>{ev.mission}</div></div>
      <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Team {ev.filledSpots}/{ev.totalSpots}</div>
          <div style={{ display: 'flex', gap: 8 }}>{[{ c: C.ac, l: 'In' }, { c: C.rd, l: 'Out' }, { c: C.td, l: 'Pending' }].map(s => <div key={s.l} style={{ display: 'flex', alignItems: 'center', gap: 3 }}><div style={{ width: 7, height: 7, borderRadius: '50%', background: s.c }} /><span style={{ fontSize: 9, color: C.ts }}>{s.l}</span></div>)}</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 64px)', gap: 10, marginBottom: 10 }}>
          {all.map(a => <div key={a.id} style={{ textAlign: 'center' }}><Av src={a.photo} size={48} ring={SC[a.status] || C.td} /><div style={{ fontSize: 9, marginTop: 3, color: C.ts, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.id === CURRENT_USER.id ? 'You' : a.name.split(' ')[0]}</div></div>)}
          {Array.from({ length: open }).map((_, i) => <div key={`o${i}`} style={{ textAlign: 'center' }}><div style={{ width: 48, height: 48, borderRadius: '50%', border: `2px dashed ${C.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: C.td }}>+</div><div style={{ fontSize: 9, marginTop: 3, color: C.td }}>Open</div></div>)}
        </div>
        {ev.bench.length > 0 && <><div style={{ fontSize: 11, color: C.td, marginBottom: 6, marginTop: 4 }}>Bench ({ev.bench.length})</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{ev.bench.map(a => <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: C.sf, borderRadius: 20, padding: '4px 10px 4px 4px' }}><Av src={a.photo} size={22} ring={SC[a.status]} /><span style={{ fontSize: 10, color: C.ts }}>{a.name.split(' ')[0]}</span></div>)}</div></>}
      </div>
      {ev.freeAgents.length > 0 && <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: C.yl }}>👤 Free Agents ({ev.freeAgents.length})</div>{ev.freeAgents.map(fa => <div key={fa.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: C.sf, borderRadius: 12, marginBottom: 8, border: fa.isSelf ? `1px solid ${C.ac}40` : `1px solid ${C.bd}` }}><Av src={fa.photo} size={40} ring={C.yl} /><div style={{ flex: 1 }}><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span style={{ fontSize: 13, fontWeight: 600 }}>{fa.isSelf ? 'You (FA)' : fa.name}</span><span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 6, background: C.yl + '20', color: C.yl, fontWeight: 600 }}>{fa.skillLevel}</span></div><div style={{ fontSize: 10, color: C.ts, marginTop: 1 }}>{fa.eventsAttended} events · {fa.trophyCount} 🏆</div></div>{!fa.isSelf && ev.isOwnEvent && <button style={{ background: C.ac, color: '#000', border: 'none', borderRadius: 16, padding: '6px 14px', fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Accept</button>}</div>)}</div>}
      {ev.lastMessage && <div style={{ padding: '14px 16px', borderBottom: `1px solid ${C.bd}` }}><div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Last Message</div><div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, background: C.sf, borderRadius: 12, padding: 12 }}><Av src={ev.lastMessage.photo} size={32} /><div><div style={{ fontSize: 12, fontWeight: 600 }}>{ev.lastMessage.name}</div><div style={{ fontSize: 12, color: C.ts, marginTop: 2 }}>{ev.lastMessage.text}</div></div></div></div>}
      <div style={{ padding: '14px 16px 24px', display: 'flex', gap: 10 }}>
        {ev.isOwnEvent ? <><button style={{ flex: 1, padding: 12, border: `1px solid ${C.bd}`, background: C.sf, color: C.tx, borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Add Friends</button><button style={{ flex: 1, padding: 12, border: 'none', background: ev.visibility === 'private' ? C.ac : C.sf, color: ev.visibility === 'private' ? '#000' : C.tx, borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', ...(ev.visibility === 'public' ? { border: `1px solid ${C.bd}` } : {}) }}>{ev.visibility === 'private' ? '✓ Go Public' : 'Edit Event'}</button></> : <><button style={{ flex: 1, padding: 12, border: `1px solid ${C.bd}`, background: C.sf, color: C.tx, borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Chat</button><button style={{ flex: 1, padding: 12, border: 'none', background: C.ac, color: '#000', borderRadius: 14, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>Join Event</button></>}
      </div>
    </div>
  );
}

// ─── Main EventsTab ─────────────────────────────────────────────

interface EventsTabProps { onCreateEvent?: () => void; }

export default function EventsTab({ onCreateEvent }: EventsTabProps) {
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [sel, setSel] = useState<CliqEvent | null>(null);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);

  if (sel) return <EventDetail ev={sel} onBack={() => setSel(null)} />;

  const evts = tab === 'upcoming' ? EVENTS : PAST_EVENTS;
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: C.bg, color: C.tx, position: 'relative' }}>
      {/* Fullscreen story overlay */}
      {storyIndex !== null && (
        <FullscreenStory stories={STORIES} startIndex={storyIndex} onClose={() => setStoryIndex(null)} />
      )}

      {/* Header — no + button, moved to stories ribbon */}
      <div style={{ padding: '14px 16px 10px', background: C.sf, borderBottom: `1px solid ${C.bd}` }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>Events</div>
      </div>

      <StoriesRibbon
        stories={STORIES}
        onCreateEvent={onCreateEvent || (() => {})}
        onStoryTap={(i) => setStoryIndex(i)}
      />

      <div style={{ display: 'flex', gap: 8, padding: '10px 16px' }}>
        {(['upcoming', 'past'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: tab === t ? C.ac : C.sf, color: tab === t ? '#000' : C.ts, border: tab === t ? 'none' : `1px solid ${C.bd}`, borderRadius: 20, padding: '7px 18px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center', textTransform: 'capitalize' }}>
            {t} ({t === 'upcoming' ? EVENTS.length : PAST_EVENTS.length})
          </button>
        ))}
      </div>
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 4, paddingBottom: 16 }}>
        {evts.map(ev => <EventCard key={ev.id} ev={ev} onClick={() => setSel(ev)} />)}
      </div>
    </div>
  );
}
