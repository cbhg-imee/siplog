import { useEffect } from 'react';
import Mascot from './MascotArt';
function Toast({ t, avatar, onDismiss }) {
  useEffect(() => { const id = setTimeout(() => onDismiss(t.id), 5200); return () => clearTimeout(id); }, [t.id, onDismiss]);
  return (
    <div className="toast" role="status" onClick={() => onDismiss(t.id)}>
      <Mascot kind={avatar} mood="energized" size={52} />
      <div><strong>{t.title}</strong><span>{t.text}</span></div>
    </div>
  );
}
export default function AchievementToast({ toasts, avatar, onDismiss }) {
  return <div className="toasts">{toasts.map((t) => <Toast key={t.id} t={t} avatar={avatar} onDismiss={onDismiss} />)}</div>;
}
