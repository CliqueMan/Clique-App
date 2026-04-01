import { useState } from 'react';
import { C } from './data';
import EventsTab from './screens/EventsTab';
import DiscoverTab from './screens/DiscoverTab';
import BlocsTab from './screens/BlocsTab';
import ProfileTab from './screens/ProfileTab';
import CreateEventFlow from './screens/CreateEventFlow';

type TabId = 'events' | 'discover' | 'blocs' | 'profile';
const TABS: { id: TabId; icon: string; label: string }[] = [
  { id: 'events', icon: '📅', label: 'Events' },
  { id: 'discover', icon: '🔍', label: 'Discover' },
  { id: 'blocs', icon: '🏛️', label: 'Blocs' },
  { id: 'profile', icon: '👤', label: 'Profile' },
];

function BottomNav({ tab, setTab }: { tab: TabId; setTab: (t: TabId) => void }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-around', padding: '6px 0 10px', background: C.sf, borderTop: `1px solid ${C.bd}`, flexShrink: 0 }}>
      {TABS.map(t => (
        <div key={t.id} onClick={() => setTab(t.id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1, cursor: 'pointer', padding: '4px 12px', opacity: tab === t.id ? 1 : 0.4, transition: 'opacity 0.15s' }}>
          <span style={{ fontSize: 18 }}>{t.icon}</span>
          <span style={{ fontSize: 9, color: tab === t.id ? C.ac : C.ts, fontWeight: 600 }}>{t.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabId>('events');
  const [overlay, setOverlay] = useState<'createEvent' | null>(null);

  const content = () => {
    if (overlay === 'createEvent') return <CreateEventFlow onBack={() => setOverlay(null)} onDone={() => setOverlay(null)} />;
    const screen = {
      events: <EventsTab onCreateEvent={() => setOverlay('createEvent')} />,
      discover: <DiscoverTab />,
      blocs: <BlocsTab />,
      profile: <ProfileTab />,
    }[tab];
    return <><div style={{ flex: 1, overflowY: 'auto' }}>{screen}</div><BottomNav tab={tab} setTab={setTab} /></>;
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 375, height: 780, margin: '20px auto', background: C.bg, color: C.tx, fontFamily: "'DM Sans',-apple-system,BlinkMacSystemFont,sans-serif", display: 'flex', flexDirection: 'column', borderRadius: 28, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: `1px solid ${C.bd}` }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
        {content()}
      </div>
    </div>
  );
}
