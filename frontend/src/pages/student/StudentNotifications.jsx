import { useEffect, useState } from 'react';
import { getMyNotifications } from '../../services/studentApi';

export default function StudentNotifications() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    getMyNotifications().then(setItems);
  }, []);

  return (
    <div>
      <h1>Notifications</h1>
      {items.length === 0 && <p className="muted">Aucune notification.</p>}
      <ul className="list">
        {items.map((n) => (
          <li key={n.id} className={`alert ${n.type === 'alerte' ? 'warning' : 'info'}`}>
            <strong>{n.date}</strong> : {n.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
