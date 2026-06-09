import { db } from "../../db";
import { conversations, messages } from "@shared/schema";
import { eq, desc, and, ne } from "drizzle-orm";

export interface IChatStorage {
  getConversation(id: number, userId?: string | null): Promise<typeof conversations.$inferSelect | undefined>;
  getAllConversations(userId?: string | null): Promise<(typeof conversations.$inferSelect)[]>;
  createConversation(title: string, userId?: string | null): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number, userId?: string | null): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect>;
  getUserHistory(userId: string, excludeConversationId: number, limit?: number): Promise<{ content: string }[]>;
}

export const chatStorage: IChatStorage = {
  async getConversation(id: number, userId?: string | null) {
    const conditions = userId
      ? and(eq(conversations.id, id), eq(conversations.userId, userId))
      : eq(conversations.id, id);
    const [conversation] = await db.select().from(conversations).where(conditions);
    return conversation;
  },

  async getAllConversations(userId?: string | null) {
    const conditions = userId ? eq(conversations.userId, userId) : undefined;
    return db.select().from(conversations).where(conditions).orderBy(desc(conversations.createdAt));
  },

  async createConversation(title: string, userId?: string | null) {
    const [conversation] = await db.insert(conversations).values({ title, userId }).returning();
    return conversation;
  },

  async deleteConversation(id: number, userId?: string | null) {
    const conv = userId
      ? await db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, userId)))
      : await db.select().from(conversations).where(eq(conversations.id, id));
    if (conv.length === 0) return;
    await db.delete(messages).where(eq(messages.conversationId, id));
    await db.delete(conversations).where(eq(conversations.id, id));
  },

  async getMessagesByConversation(conversationId: number) {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  },

  async createMessage(conversationId: number, role: string, content: string) {
    const [message] = await db.insert(messages).values({ conversationId, role, content }).returning();
    return message;
  },

  async getUserHistory(userId: string, excludeConversationId: number, limit = 40) {
    const rows = await db
      .select({ content: messages.content })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(
        and(
          eq(conversations.userId, userId),
          eq(messages.role, "user"),
          ne(messages.conversationId, excludeConversationId),
        ),
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    return rows;
  },
};

