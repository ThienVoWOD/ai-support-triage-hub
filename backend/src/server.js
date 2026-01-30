import express from "express";
import cors from "cors";
import { z } from "zod";

import { config } from "./config.js";
import { prisma } from "./db.js";
import { triageQueue } from "./queue.js";

const app = express();
app.use(cors({ origin: config.corsOrigins, credentials: true }));
app.use(express.json());

const ticketCreateSchema = z.object({
  title: z.string().min(3).max(255),
  description: z.string().min(5),
});

const ticketUpdateSchema = z.object({
  draftResponse: z.string().min(3),
});

app.get("/health", (_, res) => {
  res.json({ status: "ok" });
});

app.post("/tickets", async (req, res) => {
  const parsed = ticketCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }

  const ticket = await prisma.ticket.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      status: "open",
    },
  });

  // Log ticket creation for visibility
  console.log(`Created ticket ${ticket.id}: ${ticket.title}`);

  await triageQueue.add("triage", { ticketId: ticket.id });
  console.log(`Enqueued triage job for ticket ${ticket.id}`);

  return res.status(201).json(ticket);
});

app.get("/tickets", async (_, res) => {
  const tickets = await prisma.ticket.findMany({
    orderBy: { createdAt: "desc" },
  });
  res.json(tickets);
});

app.get("/tickets/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    return res.status(404).json({ error: "Not found" });
  }
  res.json(ticket);
});

app.patch("/tickets/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const parsed = ticketUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid payload" });
  }
  const ticket = await prisma.ticket.update({
    where: { id },
    data: { draftResponse: parsed.data.draftResponse },
  });
  res.json(ticket);
});

app.post("/tickets/:id/resolve", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }
  const ticket = await prisma.ticket.update({
    where: { id },
    data: { status: "resolved", resolvedAt: new Date() },
  });
  res.json(ticket);
});

const port = process.env.PORT || 8000;
app.listen(port, () => {
  console.log(`API listening on :${port}`);
});
