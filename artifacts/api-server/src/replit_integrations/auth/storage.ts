import { users, type User } from "@shared/models/auth";
import { db } from "../../db";
import { eq } from "drizzle-orm";
import { deleteAppAccount } from "../../account-deletion";
import { withStorePremium } from "../../billing";
import { clerkProfiles } from "../../clerk-profiles";

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined>;
  deleteUser(userId: string, clerkUserId?: string): Promise<{ cleanupPending: boolean }>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const user = await this.getRawUser(id);
    return user ? withStorePremium(user) : undefined;
  }

  async getRawUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }



  async getAllUsers(): Promise<User[]> {
    const rows = await db.select().from(users).orderBy(users.createdAt);
    const identities = await clerkProfiles(rows.map(row => row.id));
    return rows.map(row => ({ ...row, ...identities.get(row.id) }));
  }

  async setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined> {
    const [user] = await db.update(users).set({ isPremium, updatedAt: new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }

  async deleteUser(userId: string, clerkUserId?: string) {
    return deleteAppAccount(userId, undefined, clerkUserId);
  }
}

export const authStorage = new AuthStorage();
