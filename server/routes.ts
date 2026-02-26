import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { insertHighlightSchema, insertNoteSchema } from "@shared/schema";
import { textToSpeech } from "./replit_integrations/audio/client";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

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
    const version = (req.query.version as string) || "isb";
    if (!query.trim()) return res.json([]);
    const results = await storage.searchVerses(query, version);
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
    res.json(await storage.getHighlights(bookId, chapter));
  });

  app.post(api.highlights.set.path, async (req, res) => {
    const parsed = insertHighlightSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid highlight data" });
    res.json(await storage.setHighlight(parsed.data));
  });

  app.delete(api.highlights.remove.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    const verse = Number(req.params.verse);
    await storage.removeHighlight(bookId, chapter, verse);
    res.json({ success: true });
  });

  app.get(api.notes.all.path, async (_req, res) => {
    res.json(await storage.getAllNotes());
  });

  app.get(api.notes.list.path, async (req, res) => {
    const bookId = Number(req.params.bookId);
    const chapter = Number(req.params.chapter);
    res.json(await storage.getNotes(bookId, chapter));
  });

  app.post(api.notes.add.path, async (req, res) => {
    const parsed = insertNoteSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid note data" });
    res.json(await storage.addNote(parsed.data));
  });

  app.patch(api.notes.update.path, async (req, res) => {
    const id = Number(req.params.id);
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: "Content is required" });
    const note = await storage.updateNote(id, content);
    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  });

  app.delete(api.notes.remove.path, async (req, res) => {
    await storage.deleteNote(Number(req.params.id));
    res.json({ success: true });
  });

  app.post("/api/tts", async (req, res) => {
    try {
      const { text } = req.body;
      if (!text || typeof text !== "string") {
        return res.status(400).json({ error: "Text is required" });
      }

      let lastError: any;
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const audioBuffer = await textToSpeech(text, "onyx", "mp3");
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
