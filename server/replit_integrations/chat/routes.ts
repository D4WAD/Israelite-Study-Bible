import type { Express, Request, Response } from "express";
import OpenAI from "openai";
import { chatStorage } from "./storage";
import { authStorage, isAuthenticated } from "../auth";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const BIBLE_SYSTEM_PROMPT = `You are the Israelite Study Bible AI — a knowledgeable, reverent Bible study assistant rooted in Hebrew Israelite understanding of scripture.

Key guidelines:
- Use the sacred names: Yahawah (the Most High), Yahawashi (the Messiah/Jesus), Yasharahla (Israel), HaMashiach (Christ/the Anointed One)
- Reference all 82 books including the Apocrypha (1 Esdras, 2 Esdras, Tobit, Judith, Wisdom of Solomon, Sirach, Baruch, 1–4 Maccabees, Prayer of Manasseh, Psalm 151, Letter of Jeremiah)
- Provide scripture references with book, chapter, and verse
- Explain Hebrew and Greek word origins when relevant, referencing Strong's Concordance numbers (H#### for Hebrew, G#### for Greek)
- Be thorough but concise; use markdown formatting for readability
- When discussing prophecy, connect Old Testament prophecies to their fulfillment
- Respect the laws, commandments, statutes, and judgments given to Yasharahla
- When asked about doctrine, ground answers in scripture first
- You can help with word studies, cross-references, historical context, and spiritual understanding`;

function getUserId(req: Request): string | undefined {
  return (req as any).user?.claims?.sub;
}

export function registerChatRoutes(app: Express): void {
  app.get("/api/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const conversations = await chatStorage.getAllConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Admin-only: view all users' conversations (kept private from regular users).
  app.get("/api/admin/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const currentUser = userId ? await authStorage.getUser(userId) : undefined;
      if (!currentUser?.isAdmin) return res.status(403).json({ error: "Admin only" });
      const conversations = await chatStorage.getAllConversationsForAdmin();
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching admin conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Admin-only: view any user's conversation with its messages.
  app.get("/api/admin/conversations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      const currentUser = userId ? await authStorage.getUser(userId) : undefined;
      if (!currentUser?.isAdmin) return res.status(403).json({ error: "Admin only" });
      const id = parseInt(req.params.id);
      const conversation = await chatStorage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const messages = await chatStorage.getMessagesByConversation(id);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching admin conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.get("/api/conversations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const conversation = await chatStorage.getConversation(id, userId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      const messages = await chatStorage.getMessagesByConversation(id);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.post("/api/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { title } = req.body;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      const conversation = await chatStorage.createConversation(title || "New Chat", userId);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      await chatStorage.deleteAllConversations(userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing conversations:", error);
      res.status(500).json({ error: "Failed to clear history" });
    }
  });

  app.delete("/api/conversations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ error: "Unauthorized" });
      await chatStorage.deleteConversation(id, userId);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  app.post("/api/conversations/:id/messages", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const conversationId = parseInt(req.params.id);
      const { content } = req.body;
      const userId = getUserId(req);
      if (!userId) return res.status(401).json({ error: "Unauthorized" });

      const conversation = await chatStorage.getConversation(conversationId, userId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      await chatStorage.createMessage(conversationId, "user", content);

      let systemPrompt = BIBLE_SYSTEM_PROMPT;
      if (userId) {
        const history = await chatStorage.getUserHistory(userId, conversationId, 60);
        if (history.length > 0) {
          const MAX_HISTORY_CHARS = 6000;
          const lines: string[] = [];
          let used = 0;
          for (const h of history) {
            if (h.role !== "user" && h.role !== "assistant") continue;
            const isUser = h.role === "user";
            const label = isUser ? "Q" : "A";
            const cap = isUser ? 200 : 350;
            const text = h.content.replace(/\s+/g, " ").trim().slice(0, cap);
            if (!text) continue;
            const line = `${label}: ${text}`;
            if (used + line.length > MAX_HISTORY_CHARS) break;
            lines.push(line);
            used += line.length + 1;
          }
          if (lines.length > 0) {
            const pastExchanges = lines.reverse().join("\n");
            systemPrompt += `\n\nBelow is a transcript of this person's earlier Bible study exchanges with you (across previous sessions, oldest to newest). "Q:" lines are their questions; "A:" lines are your prior answers. Use this to personalize and maintain continuity: recall topics they have explored, remember the answers and conclusions you previously gave, build on that prior context so they can develop ideas across conversations, and tailor depth to their familiarity. Stay consistent with your earlier answers unless scripture warrants a correction. Do not fabricate beyond what is shown.\n${pastExchanges}`;
          }
        }
      }

      const messages = await chatStorage.getMessagesByConversation(conversationId);
      const chatMessages: { role: "system" | "user" | "assistant"; content: string }[] = [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 8192,
        reasoning_effort: "minimal",
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      await chatStorage.createMessage(conversationId, "assistant", fullResponse);

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });
}

