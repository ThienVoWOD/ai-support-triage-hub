import { Worker } from "bullmq";
import { z } from "zod";
import { config } from "./config.js";
import { prisma } from "./db.js";
import { triageWithAI } from "./ai.js";

const triageSchema = z.object({
  category: z.enum(["Billing", "Technical", "Feature Request"]),
  sentiment: z.number().int().min(1).max(10),
  urgency: z.enum(["High", "Medium", "Low"]),
  draft: z.string().min(5),
});

const mapCategory = (value) =>
  value === "Feature Request" ? "Feature_Request" : value;

new Worker(
  "triage",
  async (job) => {
    const ticket = await prisma.ticket.findUnique({
      where: { id: job.data.ticketId },
    });
    if (!ticket || ticket.status === "resolved") {
      return;
    }

    const raw = await triageWithAI({
      title: ticket.title,
      description: ticket.description,
      apiKey: config.openaiApiKey,
      model: config.openaiModel,
    });

    const parsed = triageSchema.safeParse(raw);
    const result = parsed.success
      ? parsed.data
      : {
          category: "Technical",
          sentiment: 5,
          urgency: "Medium",
          draft:
            "Thanks for reaching out. We’re looking into your issue now and will follow up shortly with next steps.",
        };

    await prisma.ticket.update({
      where: { id: ticket.id },
      data: {
        category: mapCategory(result.category),
        sentiment: result.sentiment,
        urgency: result.urgency,
        draftResponse: result.draft,
        status: "triaged",
      },
    });
  },
  { connection: { url: config.redisUrl } }
);
