import { useEffect, useState } from "react";
import { API_BASE_URL } from "./config";

export default function NotificationBell({ userId }) {
  const seenKey = `shopliteSeen_${userId}`;
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState(() => sessionStorage.getItem(seenKey) || "");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/my-notifications`, {
          headers: { Authorization: `Bearer ${sessionStorage.getItem("shopliteToken") || ""}` },
        });
        if (response.ok) setItems((await response.json()).notifications.slice().reverse());
      } catch {
        // The shop keeps working if notifications are unavailable.
      }
    };
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  const unread = items.filter((item) => item.createdAt > seen).length;
  const toggle = () => {
    if (!open && items.length) {
      setSeen(items[0].createdAt);
      sessionStorage.setItem(seenKey, items[0].createdAt);
    }
    setOpen(!open);
  };

  return (
    <div className="bell-wrap">
      <button type="button" className="bell-button" onClick={toggle} aria-label={`Notifications, ${unread} unread`}>
        🔔{unread > 0 && <span className="cart-count">{unread}</span>}
      </button>
      {open && (
        <div className="bell-menu">
          <strong>Notifications</strong>
          {items.length === 0 && <p>No notifications yet.</p>}
          {items.slice(0, 8).map((item) => (
            <p key={item.id}>{item.message}<small>{new Date(item.createdAt).toLocaleString("en-IN")}</small></p>
          ))}
        </div>
      )}
    </div>
  );
}
