import { useState } from 'react';
import { C } from './data';
import EventsTab from './screens/EventsTab';
import DiscoverTab from './screens/DiscoverTab';
import BlocsTab from './screens/BlocsTab';
import ProfileTab from './screens/ProfileTab';
import CreateEventFlow from './screens/CreateEventFlow';

type TabId = 'events' | 'discover' | 'blocs' | 'profile';

import cliqueLogo from './clique-logo.png';

function BottomNav({ tab, setTab, onCreateTap }: { tab: TabId; setTab: (t: TabId) => void; onCreateTap: () => void }) {
  const tabs: { id: TabId | 'create'; icon: string; label: string }[] = [
    { id: 'events', icon: '📅', label: 'Events' },
    { id: 'discover', icon: '🔍', label: 'Discover' },
    { id: 'create', icon: '', label: '' },
    { id: 'blocs', icon: '🏛️', label: 'Blocs' },
    { id: 'profile', icon: '👤', label: 'Profile' },
  ];
  return (
    <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'flex-end', padding: '6px 0 10px', background: C.sf, borderTop: `1px solid ${C.bd}`, flexShrink: 0 }}>
      {tabs.map(t => {
        if (t.id === 'create') {
          return (
            <div key="create" onClick={onCreateTap} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer', marginTop: -20 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: C.bg, border: `2.5px solid ${C.ac}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 16px ${C.ac}30`, overflow: 'hidden' }}>
                <img src={cliqueLogo} alt="Create" style={{ width: 36, height: 36, objectFit: 'contain' }} />
              </div>
            </div>
          );
        }
        return (
          <div key={t.id} onClick={() => setTab(t.id as TabId)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, cursor: 'pointer', padding: '4px 12px', opacity: tab === t.id ? 1 : 0.4, transition: 'opacity 0.15s' }}>
            <span style={{ fontSize: 18 }}>{t.icon}</span>
            <span style={{ fontSize: 9, color: tab === t.id ? C.ac : C.ts, fontWeight: 600 }}>{t.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function CreateMenu({ onPlanEvent, onGoFA, onClose }: { onPlanEvent: () => void; onGoFA: () => void; onClose: () => void }) {
  return (
    <div onClick={onClose} style={{ position: 'absolute', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: C.sf, borderRadius: '20px 20px 0 0', padding: '8px 16px 24px' }}>
        <div style={{ width: 36, height: 4, borderRadius: 2, background: C.bd, margin: '0 auto 16px' }} />
        <div onClick={onPlanEvent} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: C.ac + '12', border: `1px solid ${C.ac}40`, borderRadius: 16, cursor: 'pointer', marginBottom: 10 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: C.ac + '20', border: `2px solid ${C.ac}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📅</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.ac }}>Plan Event</div>
            <div style={{ fontSize: 11, color: C.ts, marginTop: 2 }}>Organize a game with your clique</div>
          </div>
          <span style={{ fontSize: 16, color: C.ac }}>→</span>
        </div>
        <div onClick={onGoFA} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: C.yl + '12', border: `1px solid ${C.yl}40`, borderRadius: 16, cursor: 'pointer' }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: C.yl + '20', border: `2px solid ${C.yl}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>👤</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.yl }}>Go Free Agent</div>
            <div style={{ fontSize: 11, color: C.ts, marginTop: 2 }}>List yourself and let planners find you</div>
          </div>
          <span style={{ fontSize: 16, color: C.yl }}>→</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabId>('events');
  const [overlay, setOverlay] = useState<'createEvent' | 'createMenu' | null>(null);
  const [startFA, setStartFA] = useState(false);

  const handlePlanEvent = () => setOverlay('createEvent');
  const handleGoFA = () => { setOverlay(null); setTab('discover'); setStartFA(true); setTimeout(() => setStartFA(false), 100); };

  const content = () => {
    if (overlay === 'createEvent') return <CreateEventFlow onBack={() => setOverlay(null)} onDone={() => setOverlay(null)} />;
    const screen = {
      events: <EventsTab onCreateEvent={() => setOverlay('createEvent')} />,
      discover: <DiscoverTab startFA={startFA} />,
      blocs: <BlocsTab />,
      profile: <ProfileTab />,
    }[tab];
    return <><div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>{screen}</div><BottomNav tab={tab} setTab={setTab} onCreateTap={() => setOverlay('createMenu')} /></>;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 375, height: 780, margin: '20px auto', background: C.bg, color: C.tx, fontFamily: "'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif", display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: `1px solid ${C.bd}`, position: 'relative' }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
        {content()}
        {overlay === 'createMenu' && <CreateMenu onPlanEvent={handlePlanEvent} onGoFA={handleGoFA} onClose={() => setOverlay(null)} />}
      </div>
    </div>
  );
}
