import { db } from "../../db";
import { conversations, messages, users } from "@shared/schema";
import { eq, desc, and, ne, inArray } from "drizzle-orm";

export type AdminConversation = typeof conversations.$inferSelect & {
  userEmail: string | null;
  userFirstName: string | null;
  userLastName: string | null;
};

export interface IChatStorage {
  getConversation(id: number, userId?: string | null): Promise<typeof conversations.$inferSelect | undefined>;
  getAllConversations(userId?: string | null): Promise<(typeof conversations.$inferSelect)[]>;
  getAllConversationsForAdmin(): Promise<AdminConversation[]>;
  createConversation(title: string, userId?: string | null): Promise<typeof conversations.$inferSelect>;
  deleteConversation(id: number, userId?: string | null): Promise<void>;
  deleteAllConversations(userId: string): Promise<void>;
  getMessagesByConversation(conversationId: number): Promise<(typeof messages.$inferSelect)[]>;
  createMessage(conversationId: number, role: string, content: string): Promise<typeof messages.$inferSelect>;
  getUserHistory(userId: string, excludeConversationId: number, limit?: number): Promise<{ role: string; content: string }[]>;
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
    if (!userId) return [];
    return db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.createdAt));
  },

  async getAllConversationsForAdmin() {
    return db
      .select({
        id: conversations.id,
        userId: conversations.userId,
        title: conversations.title,
        createdAt: conversations.createdAt,
        userEmail: users.email,
        userFirstName: users.firstName,
        userLastName: users.lastName,
      })
      .from(conversations)
      .leftJoin(users, eq(conversations.userId, users.id))
      .orderBy(desc(conversations.createdAt));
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

  async deleteAllConversations(userId: string) {
    const convs = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(eq(conversations.userId, userId));
    if (convs.length === 0) return;
    const ids = convs.map((c) => c.id);
    await db.delete(messages).where(inArray(messages.conversationId, ids));
    await db.delete(conversations).where(inArray(conversations.id, ids));
  },

  async getMessagesByConversation(conversationId: number) {
    return db.select().from(messages).where(eq(messages.conversationId, conversationId)).orderBy(messages.createdAt);
  },

  async createMessage(conversationId: number, role: string, content: string) {
    const [message] = await db.insert(messages).values({ conversationId, role, content }).returning();
    return message;
  },

  async getUserHistory(userId: string, excludeConversationId: number, limit = 60) {
    const rows = await db
      .select({ role: messages.role, content: messages.content })
      .from(messages)
      .innerJoin(conversations, eq(messages.conversationId, conversations.id))
      .where(
        and(
          eq(conversations.userId, userId),
          ne(messages.conversationId, excludeConversationId),
        ),
      )
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    return rows;
  },
};

