import { users, type User, type UpsertUser } from "@shared/models/auth";
import { db } from "../../db";
import { eq } from "drizzle-orm";
import { deleteAppAccount } from "../../account-deletion";
import { withStorePremium } from "../../billing";

export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateProfile(id: string, data: { firstName?: string; lastName?: string; profileImageUrl?: string }): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined>;
  deleteUser(userId: string): Promise<{ cleanupPending: boolean }>;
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
    return user ? withStorePremium(user) : undefined;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(users.createdAt);
  }

  async setPremiumStatus(userId: string, isPremium: boolean): Promise<User | undefined> {
    const [user] = await db.update(users).set({ isPremium, updatedAt: new Date() }).where(eq(users.id, userId)).returning();
    return user;
  }

  async deleteUser(userId: string) {
    return deleteAppAccount(userId);
  }
}

export const authStorage = new AuthStorage();
