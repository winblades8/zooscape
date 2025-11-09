import { Router } from "express";
import { randomUUID } from "node:crypto";
import { openJsonStore } from "../jsonStore";

const router = Router();
const store = openJsonStore<any>("beat-inspections");

function coerceDate(value: any): Date {
  if (value instanceof Date) return value;
  if (!value) return new Date();
  const d = new Date(value);
  return isNaN(d.getTime()) ? new Date() : d;
}

function asBool(v: any) {
  if (v === undefined || v === null) return undefined;
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v === "true" || v === "1";
  if (typeof v === "number") return v !== 0;
  return undefined;
}

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

// GET /api/beat-inspections
router.get("/today", async (req, res) => {
  const animal = String(req.query.animal || "").toLowerCase();
  const today = new Date();
  const all = await store.all();

  const match =
    all
      .filter((r) => isSameDay(new Date(r.date || r.updatedAt || Date.now()), today))
      .filter((r) => !animal || String(r.animal || "").toLowerCase() === animal)
      .sort(
        (a, b) =>
          +new Date(b.updatedAt || b.date || 0) -
          +new Date(a.updatedAt || a.date || 0)
      )[0] || null;

  res.json(match);
});

// List all
router.get("/", async (_req, res) => {
  const list = (await store.all()).sort(
    (a, b) =>
      +new Date(b.updatedAt || b.date || 0) - +new Date(a.updatedAt || a.date || 0)
  );
  res.json(list);
});

// Create
router.post("/", async (req, res) => {
  const now = new Date();
  const body = req.body || {};
  const animal = String(body.animal || "").toLowerCase();

  const item = {
    id: randomUUID(),
    userId: body.userId ?? "user123",
    animal,
    date: coerceDate(body.date || now).toISOString(),
    checkedList: asBool(body.checkedList) ?? null,
    houseCleaned: asBool(body.houseCleaned) ?? null,
    wasteDisposal: asBool(body.wasteDisposal) ?? null,
    footbathMaintained: asBool(body.footbathMaintained) ?? null,
    disinfectionFollowed: asBool(body.disinfectionFollowed) ?? null,
    pestControlFollowed: asBool(body.pestControlFollowed) ?? null,
    machineryWorking: asBool(body.machineryWorking) ?? null,
    beatRemarks: body.beatRemarks ?? null,
    officerRemarks: body.officerRemarks ?? null,
    vetRemarks: body.vetRemarks ?? null,
    directorRemarks: body.directorRemarks ?? null,
    status: body.status ?? "draft",
    submittedAt: body.status === "submitted" ? now.toISOString() : null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };

  await store.upsert(item);
  res.status(201).json(item);
});

// Update
router.put("/:id", async (req, res) => {
  const id = req.params.id;
  const existing = await store.get(id);
  if (!existing) return res.status(404).send("Not found");

  const body = req.body || {};
  const now = new Date();

  const nextStatus = body.status ?? existing.status;
  const submittedAt =
    nextStatus === "submitted" && existing.status !== "submitted"
      ? now.toISOString()
      : existing.submittedAt;

  const updated = {
    ...existing,
    animal: String(body.animal ?? existing.animal ?? "").toLowerCase(),
    date:
      body.date !== undefined
        ? coerceDate(body.date).toISOString()
        : existing.date,
    checkedList:
      body.checkedList !== undefined
        ? asBool(body.checkedList)
        : existing.checkedList,
    houseCleaned:
      body.houseCleaned !== undefined
        ? asBool(body.houseCleaned)
        : existing.houseCleaned,
    wasteDisposal:
      body.wasteDisposal !== undefined
        ? asBool(body.wasteDisposal)
        : existing.wasteDisposal,
    footbathMaintained:
      body.footbathMaintained !== undefined
        ? asBool(body.footbathMaintained)
        : existing.footbathMaintained,
    disinfectionFollowed:
      body.disinfectionFollowed !== undefined
        ? asBool(body.disinfectionFollowed)
        : existing.disinfectionFollowed,
    pestControlFollowed:
      body.pestControlFollowed !== undefined
        ? asBool(body.pestControlFollowed)
        : existing.pestControlFollowed,
    machineryWorking:
      body.machineryWorking !== undefined
        ? asBool(body.machineryWorking)
        : existing.machineryWorking,
    beatRemarks:
      body.beatRemarks !== undefined ? body.beatRemarks : existing.beatRemarks,
    officerRemarks:
      body.officerRemarks !== undefined
        ? body.officerRemarks
        : existing.officerRemarks,
    vetRemarks:
      body.vetRemarks !== undefined ? body.vetRemarks : existing.vetRemarks,
    directorRemarks:
      body.directorRemarks !== undefined
        ? body.directorRemarks
        : existing.directorRemarks,
    status: nextStatus,
    submittedAt,
    updatedAt: now.toISOString(),
  };

  await store.upsert(updated);
  res.json(updated);
});

export default router;