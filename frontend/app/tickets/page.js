"use client";

import { useState } from "react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function NewTicketPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState(null);

  const submit = async (event) => {
    event.preventDefault();
    setStatus("saving");
    const res = await fetch(`${apiUrl}/tickets`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
    });
    if (res.ok) {
      setStatus("saved");
      setTitle("");
      setDescription("");
    } else {
      setStatus("error");
    }
  };

  return (
    <main>
      <header>
        <div>
          <h1>Create Ticket</h1>
          <small>AI triage happens asynchronously after submit.</small>
        </div>
        <a className="button secondary" href="/">
          Back to Dashboard
        </a>
      </header>

      <form className="card" onSubmit={submit}>
        <label>
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            minLength={3}
            style={{ width: "100%", marginTop: 6, padding: 10, borderRadius: 8 }}
          />
        </label>
        <label style={{ display: "block", marginTop: 12 }}>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
            minLength={5}
          />
        </label>
        <div style={{ marginTop: 16, display: "flex", gap: 12 }}>
          <button className="button" type="submit">
            Submit
          </button>
          {status === "saving" && <small>Submitting...</small>}
          {status === "saved" && <small>Saved. AI will triage soon.</small>}
          {status === "error" && <small>Could not save.</small>}
        </div>
      </form>
    </main>
  );
}
