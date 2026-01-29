"use client";

import { useEffect, useState } from "react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const urgencyClass = (urgency) => {
  if (urgency === "High") return "badge high";
  if (urgency === "Low") return "badge low";
  return "badge medium";
};

export default function Home() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${apiUrl}/tickets`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setTickets(data);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <main>
      <header>
        <div>
          <h1>AI Support Triage Hub</h1>
          <small>Tickets auto-triaged in the background</small>
        </div>
        <a className="button" href="/tickets">
          New Ticket
        </a>
      </header>

      <div className="ticket-grid">
        {loading && <small>Loading tickets...</small>}
        {tickets.map((ticket) => (
          <div className="card" key={ticket.id}>
            <h3>{ticket.title}</h3>
            <p>{ticket.description}</p>
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              <span className={urgencyClass(ticket.urgency)}>
                {ticket.urgency || "Pending"}
              </span>
              <small>{ticket.category || "Uncategorized"}</small>
              <small>Sentiment: {ticket.sentiment ?? "-"}</small>
            </div>
            <div style={{ marginTop: 12 }}>
              <a className="button secondary" href={`/tickets/${ticket.id}`}>
                View Detail
              </a>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
