import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertHighlightSchema, insertNoteSchema, insertSharedPostSchema, insertPostCommentSchema, insertBookmarkSchema, insertNotificationSchema } from "@shared/schema";
import { textToSpeech } from "./replit_integrations/audio/client";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat/routes";

function getUserId(req: any): string | undefined {
  return req.user?.claims?.sub;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  await setupAuth(app);
  registerAuthRoutes(app);
  registerChatRoutes(app);

  app.get(api.books.list.path, async (_req, res) => {
    const allBooks = await storage.getBooks();
    res.json(allBooks);
  });

  app.get(api.verses.list.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    const version = (req.query.version as string) || "isb";
    const chapterVerses = await storage.getChapter(bookId, chapter, version);
    res.json(chapterVerses);
  });

  app.get(api.verses.search.path, async (req, res) => {
    const query = (req.query.query as string) || "";
    if (!query.trim()) return res.json([]);
    const results = await storage.searchVerses(query);
    res.json(results);
  });

  app.get(api.strongs.get.path, async (req, res) => {
    const entry = await storage.getStrongsEntry(req.params.strongsNumber);
    if (!entry) return res.status(404).json({ message: "Strong's entry not found" });
    res.json(entry);
  });

  app.get(api.strongs.search.path, async (req, res) => {
    const query = (req.query.query as string) || "";
    if (!query.trim()) return res.json([]);
    const results = await storage.searchStrongs(query);
    res.json(results);
  });

  app.get(api.strongs.verses.path, async (req, res) => {
    const results = await storage.getStrongsVerses(req.params.strongsNumber);
    res.json(results);
  });

  app.get(api.dictionary.get.path, async (req, res) => {
    const entry = await storage.getDictionaryEntry(req.params.word);
    if (!entry) return res.status(404).json({ message: "Dictionary entry not found" });
    res.json(entry);
  });

  app.get(api.dictionary.search.path, async (req, res) => {
    const query = (req.query.query as string) || "";
    if (!query.trim()) return res.json([]);
    const results = await storage.searchDictionary(query);
    res.json(results);
  });

  app.get(api.crudens.get.path, async (req, res) => {
    const entry = await storage.getCrudensEntry(req.params.word);
    if (!entry) return res.status(404).json({ message: "Cruden's entry not found" });
    res.json(entry);
  });

  app.get(api.crudens.search.path, async (req, res) => {
    const query = (req.query.query as string) || "";
    if (!query.trim()) return res.json([]);
    const results = await storage.searchCrudens(query);
    res.json(results);
  });

  app.get(api.highlights.list.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    const userId = getUserId(req);
    res.json(await storage.getHighlights(bookId, chapter, userId));
  });

  app.post(api.highlights.set.path, async (req, res) => {
    const userId = getUserId(req);
    const parsed = insertHighlightSchema.safeParse({ ...req.body, userId });
    if (!parsed.success) return res.status(400).json({ message: "Invalid highlight data" });
    res.json(await storage.setHighlight(parsed.data));
  });

  app.delete(api.highlights.remove.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    const verse = Number(req.params.verse);
    const userId = getUserId(req);
    await storage.removeHighlight(bookId, chapter, verse, userId);
    res.json({ success: true });
  });

  app.get(api.notes.all.path, async (req, res) => {
    const userId = getUserId(req);
    res.json(await storage.getAllNotes(userId));
  });

  app.get(api.notes.list.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    const userId = getUserId(req);
    res.json(await storage.getNotes(bookId, chapter, userId));
  });

  app.post(api.notes.add.path, async (req, res) => {
    const userId = getUserId(req);
    const parsed = insertNoteSchema.safeParse({ ...req.body, userId });
    if (!parsed.success) return res.status(400).json({ message: "Invalid note data" });
    res.json(await storage.addNote(parsed.data));
  });

  app.patch(api.notes.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const { content } = req.body;
    const userId = getUserId(req);
    if (!content) return res.status(400).json({ message: "Content is required" });
    const note = await storage.updateNote(id, content, userId);
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  });

  app.delete(api.notes.remove.path, async (req, res) => {
    const userId = getUserId(req);
    await storage.deleteNote(Number(req.params.id), userId);
    res.json({ success: true });
  });

  app.get("/api/community/posts", async (req, res) => {
    const userId = getUserId(req);
    const posts = await storage.getSharedPosts(userId);
    res.json(posts);
  });

  app.post("/api/community/posts", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const parsed = insertSharedPostSchema.safeParse({ ...req.body, userId });
    if (!parsed.success) return res.status(400).json({ message: "Invalid post data" });
    const post = await storage.createSharedPost(parsed.data);
    res.json(post);
  });

  app.delete("/api/community/posts/:id", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const currentUser = await authStorage.getUser(userId);
    await storage.deleteSharedPost(Number(req.params.id), userId, currentUser?.isAdmin);
    res.json({ success: true });
  });

  app.post("/api/community/posts/:id/like", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const result = await storage.toggleLike(Number(req.params.id), userId);
    res.json(result);
  });

  app.get("/api/community/posts/:id/comments", async (req, res) => {
    const comments = await storage.getComments(Number(req.params.id));
    res.json(comments);
  });

  app.post("/api/community/posts/:id/comments", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const parsed = insertPostCommentSchema.safeParse({ ...req.body, postId: Number(req.params.id), userId });
    if (!parsed.success) return res.status(400).json({ message: "Invalid comment data" });
    if (!parsed.data.content.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
    const comment = await storage.addComment(parsed.data);
    res.json(comment);
  });

  app.delete("/api/community/comments/:id", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const currentUser = await authStorage.getUser(userId);
    await storage.deleteComment(Number(req.params.id), userId, currentUser?.isAdmin);
    res.json({ success: true });
  });

  app.get("/api/bookmarks", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const bms = await storage.getBookmarks(userId);
    res.json(bms);
  });

  app.post("/api/bookmarks", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const parsed = insertBookmarkSchema.safeParse({ ...req.body, userId });
    if (!parsed.success) return res.status(400).json({ message: "Invalid bookmark data" });
    const bm = await storage.addBookmark(parsed.data);
    res.json(bm);
  });

  app.delete("/api/bookmarks/:id", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    await storage.deleteBookmark(Number(req.params.id), userId);
    res.json({ success: true });
  });

  app.get("/api/bookmarks/check", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const bookId = Number(req.query.bookId);
    const chapter = Number(req.query.chapter);
    const verse = req.query.verse ? Number(req.query.verse) : undefined;
    const exists = await storage.isBookmarked(userId, bookId, chapter, verse);
    res.json({ bookmarked: exists });
  });

  app.get("/api/notifications", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const notifs = await storage.getNotifications(userId);
    res.json(notifs);
  });

  app.get("/api/notifications/unread-count", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const count = await storage.getUnreadNotificationCount(userId);
    res.json({ count });
  });

  app.patch("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    await storage.markNotificationRead(Number(req.params.id), userId);
    res.json({ success: true });
  });

  app.patch("/api/notifications/read-all", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    await storage.markAllNotificationsRead(userId);
    res.json({ success: true });
  });

  app.delete("/api/notifications/:id", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    await storage.deleteNotification(Number(req.params.id), userId);
    res.json({ success: true });
  });

  app.post("/api/notifications/message", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { toUserId, message } = req.body;
    if (!toUserId || !message) return res.status(400).json({ message: "toUserId and message are required" });
    const notif = await storage.sendMessageToUser(userId, toUserId, message);
    res.json(notif);
  });

  app.post("/api/notifications/share-note", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { toUserId, noteId: rawNoteId, message } = req.body;
    const noteId = Number(rawNoteId);
    if (!toUserId || !noteId || isNaN(noteId)) return res.status(400).json({ message: "toUserId and noteId are required" });
    const userNotes = await storage.getAllNotes(userId);
    const targetNote = userNotes.find((n: any) => n.id === noteId);
    if (!targetNote) return res.status(404).json({ message: "Note not found or not owned by you" });
    const notif = await storage.shareNoteWithUser(
      userId,
      toUserId,
      noteId,
      message || `Shared a study note: "${targetNote.content.substring(0, 100)}${targetNote.content.length > 100 ? '...' : ''}"`
    );
    res.json(notif);
  });

  app.get("/api/notifications/users", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const currentUser = await authStorage.getUser(userId);
    const userList = await storage.getAdminUserList();
    if (currentUser?.isAdmin) {
      res.json(userList);
    } else {
      res.json(userList.map(u => ({ id: u.id, name: u.name, email: null, image: u.image })));
    }
  });

  app.post("/api/admin/notify-user", isAuthenticated, async (req, res) => {
    const userId = getUserId(req)!;
    const { authStorage } = await import("./replit_integrations/auth/storage");
    const currentUser = await authStorage.getUser(userId);
    if (!currentUser?.isAdmin) return res.status(403).json({ message: "Admin only" });
    const { toUserId, message } = req.body;
    if (!toUserId || !message) return res.status(400).json({ message: "toUserId and message are required" });
    const notif = await storage.createNotification({
      userId: toUserId,
      fromUserId: userId,
      type: "admin_message",
      title: "Message from Admin",
      message,
    });
    res.json(notif);
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const { text, voice } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }
      const validVoices = ["alloy", "echo", "fable", "onyx", "nova", "shimmer"] as const;
      const selectedVoice = validVoices.includes(voice) ? voice : "onyx";

      let lastError: any;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const audioBuffer = await textToSpeech(text, selectedVoice, "mp3");
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("Content-Length", audioBuffer.length.toString());
          return res.send(audioBuffer);
        } catch (e) {
          lastError = e;
          if (attempt < 2) {
            await new Promise(r => setTimeout(r, 500 * (attempt + 1)));
          }
        }
      }

      console.error("TTS error after 3 attempts:", lastError);
      res.status(500).json({ error: "Failed to generate speech" });
    } catch (error) {
      console.error("TTS error:", error);
      res.status(500).json({ error: "Failed to generate speech" });
    }
  });

  return httpServer;
}
