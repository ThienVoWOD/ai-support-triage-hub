"use client";

import { useEffect, useState } from "react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function TicketDetail({ params }) {
  const { id } = params;
  const [ticket, setTicket] = useState(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState(null);

  const loadTicket = async () => {
    const res = await fetch(`${apiUrl}/tickets/${id}`);
    if (res.ok) {
      const data = await res.json();
      setTicket(data);
      setDraft(data.draftResponse || "");
    }
  };

  useEffect(() => {
    loadTicket();
  }, [id]);

  const saveDraft = async () => {
    setStatus("saving");
    const res = await fetch(`${apiUrl}/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ draftResponse: draft }),
    });
    if (res.ok) {
      const data = await res.json();
      setTicket(data);
      setStatus("saved");
    } else {
      setStatus("error");
    }
  };

  const resolve = async () => {
    setStatus("resolving");
    const res = await fetch(`${apiUrl}/tickets/${id}/resolve`, { method: "POST" });
    if (res.ok) {
      const data = await res.json();
      setTicket(data);
      setStatus("resolved");
    } else {
      setStatus("error");
    }
  };

  if (!ticket) {
    return (
      <main>
        <p>Loading...</p>
      </main>
    );
  }

  return (
    <main>
      <header>
        <div>
          <h1>{ticket.title}</h1>
          <small>Status: {ticket.status}</small>
        </div>
        <a className="button secondary" href="/">
          Back to Dashboard
        </a>
      </header>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3>Ticket Details</h3>
        <p>{ticket.description}</p>
        <div style={{ display: "flex", gap: 12 }}>
          <small>Category: {ticket.category || "-"}</small>
          <small>Urgency: {ticket.urgency || "-"}</small>
          <small>Sentiment: {ticket.sentiment ?? "-"}</small>
        </div>
      </div>

      <div className="card">
        <h3>AI Draft Response</h3>
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
        <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
          <button className="button" onClick={saveDraft} type="button">
            Save Draft
          </button>
          <button className="button secondary" onClick={resolve} type="button">
            Resolve Ticket
          </button>
          {status && <small>{status}</small>}
        </div>
      </div>
    </main>
  );
}
