import { users, type User, type UpsertUser } from "@shared/models/auth";
import { db, pool } from "../../db";
import { eq } from "drizzle-orm";

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateProfile(id: string, data: { firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined>;
  deleteUser(userId: string): Promise<void>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const updateSet: any = {
      email: userData.email,
      updatedAt: new Date(),
    };
    if (userData.isAdmin === true) {
      updateSet.isAdmin = true;
    }
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: updateSet,
      })
      .returning();
    return user;
  }

  async updateProfile(id: string, data: { firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User | undefined> {
    const updateData: any = { updatedAt: new Date() };
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.profileImageUrl !== undefined) updateData.profileImageUrl = data.profileImageUrl || null;
    const [user] = await db.update(users).set(updateData).where(eq(users.id, id)).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(users.createdAt);
  }

  async setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined> {
    const [user] = await db.update(users).set({ isPremium, updatedAt: new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM flags WHERE reporter_id = $1`, [userId]);
      const commentIds = await client.query(`SELECT id FROM post_comments WHERE user_id = $1`, [userId]);
      for (const row of commentIds.rows) {
        await client.query(`DELETE FROM flags WHERE target_type = 'comment' AND target_id = $1`, [row.id]);
      }
      const postIds = await client.query(`SELECT id FROM shared_posts WHERE user_id = $1`, [userId]);
      for (const row of postIds.rows) {
        await client.query(`DELETE FROM post_likes WHERE post_id = $1`, [row.id]);
        await client.query(`DELETE FROM post_comments WHERE post_id = $1`, [row.id]);
        await client.query(`DELETE FROM flags WHERE target_type = 'post' AND target_id = $1`, [row.id]);
      }
      await client.query(`DELETE FROM page_views WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM notifications WHERE user_id = $1 OR from_user_id = $1`, [userId]);
      await client.query(`DELETE FROM bookmarks WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM post_likes WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM post_comments WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM shared_posts WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM messages WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id = $1)`, [userId]);
      await client.query(`DELETE FROM conversations WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM notes WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM highlights WHERE user_id = $1`, [userId]);
      await client.query(`DELETE FROM sessions WHERE sess->>'userId' = $1`, [userId]);
      await client.query(`DELETE FROM users WHERE id = $1`, [userId]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

export const authStorage = new AuthStorage();
