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
    try {
      console.log(`Worker received job ${job.id} for ticket ${job.data.ticketId}`);

      const ticket = await prisma.ticket.findUnique({
        where: { id: job.data.ticketId },
      });
      if (!ticket || ticket.status === "resolved") {
        console.log(`Ticket ${job.data.ticketId} not found or already resolved; skipping.`);
        return;
      }

      console.log(`Calling AI triage for ticket ${ticket.id}`);
      const raw = await triageWithAI({
        title: ticket.title,
        description: ticket.description,
        apiKey: config.openaiApiKey,
        model: config.openaiModel,
      });
      console.log(`AI triage completed for ticket ${ticket.id}`);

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

      console.log(`Ticket ${ticket.id} updated as triaged`);
    } catch (err) {
      console.error(`Error processing job ${job.id} for ticket ${job?.data?.ticketId}:`, err);
      throw err;
    }
  },
  { connection: { url: config.redisUrl } }
);
