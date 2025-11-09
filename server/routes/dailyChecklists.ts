import { Router } from "express";
import { randomUUID } from "node:crypto";
import { openJsonStore } from "../jsonStore";

const router = Router();
const store = openJsonStore<any>("daily-checklists");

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

// Get today's checklist with animal filter support (checks animalTasks[animal])
router.get("/today", async (req, res) => {
  try {
    const animal = (req.query.animal as string | undefined)?.toLowerCase();
    const values = await store.all();

    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const todayChecklists = values.filter((v) => {
      const d = new Date(v.date);
      const dateMatches = d >= start && d <= end;
      if (!dateMatches) return false;
      if (!animal) return true;
      return Boolean(v.animalTasks && v.animalTasks[animal]);
    });

    const today =
      todayChecklists.sort(
        (a, b) =>
          +new Date(b.createdAt || b.date) - +new Date(a.createdAt || a.date)
      )[0] || null;

    res.json(today);
  } catch (error) {
    console.error("Error fetching today's checklist:", error);
    res.status(500).json({ error: "Failed to fetch today's checklist" });
  }
});

// List all
router.get("/", async (_req, res) => {
  try {
    const list = (await store.all()).sort(
      (a, b) => +new Date(b.date) - +new Date(a.date)
    );
    res.json(list);
  } catch (error) {
    console.error("Error fetching all checklists:", error);
    res.status(500).json({ error: "Failed to fetch checklists" });
  }
});

// CREATE (POST) — merge/initialize animalTasks from the incoming payload
router.post("/", async (req, res) => {
  try {
    const data = req.body || {};
    const id = randomUUID();

    const incomingTasks = (data.animalTasks || {}) as Record<string, any>;
    const mergedAnimalTasks = {
      ...(data.existingAnimalTasks || {}),
      ...incomingTasks,
    };

    const now = new Date();
    const item = {
      id,
      userId: data.userId ?? "user123",
      date: coerceDate(data.date).toISOString(),
      animalTasks: mergedAnimalTasks,
      // top-level flags
      feedEaten: asBool(data.feedEaten) ?? null,
      waterDrunk: asBool(data.waterDrunk) ?? null,
      stoolPassed: asBool(data.stoolPassed) ?? null,
      urinated: asBool(data.urinated) ?? null,
      childBorn: asBool(data.childBorn) ?? null,
      femaleInHeat: asBool(data.femaleInHeat) ?? null,
      animalDied: asBool(data.animalDied) ?? null,
      animalSick: asBool(data.animalSick) ?? null,
      strangeBehavior: asBool(data.strangeBehavior) ?? null,
      generalRemarks: data.generalRemarks ?? null,
      dutyInstructions: data.dutyInstructions ?? "",
      status: data.status ?? "draft",
      submittedAt: data.status === "submitted" ? now.toISOString() : null,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };

    await store.upsert(item);
    res.status(201).json(item);
  } catch (error) {
    console.error("Error creating checklist:", error);
    res
      .status(400)
      .json({ error: "Failed to create checklist", details: String(error) });
  }
});

// UPDATE (PUT) — merge incoming per-animal flags into existing
router.put("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const existing = await store.get(id);
    if (!existing) {
      return res.status(404).json({ error: "Checklist not found" });
    }

    const data = req.body || {};
    const submittedAt =
      data.status === "submitted" && existing.status !== "submitted"
        ? new Date().toISOString()
        : existing.submittedAt;

    const incomingTasks = (data.animalTasks || {}) as Record<string, any>;
    const mergedAnimalTasks = {
      ...(existing.animalTasks || {}),
      ...incomingTasks,
    };

    const {
      animalTasks: _discardAnimalTasks,
      date: incomingDate,
      feedEaten,
      waterDrunk,
      stoolPassed,
      urinated,
      childBorn,
      femaleInHeat,
      animalDied,
      animalSick,
      strangeBehavior,
      dutyInstructions,
      ...rest
    } = data;

    const updated = {
      ...existing,
      ...rest,
      animalTasks: mergedAnimalTasks,
      date:
        incomingDate !== undefined
          ? coerceDate(incomingDate).toISOString()
          : existing.date,
      feedEaten:
        feedEaten !== undefined ? asBool(feedEaten) : existing.feedEaten,
      waterDrunk:
        waterDrunk !== undefined ? asBool(waterDrunk) : existing.waterDrunk,
      stoolPassed:
        stoolPassed !== undefined ? asBool(stoolPassed) : existing.stoolPassed,
      urinated:
        urinated !== undefined ? asBool(urinated) : existing.urinated,
      childBorn:
        childBorn !== undefined ? asBool(childBorn) : existing.childBorn,
      femaleInHeat:
        femaleInHeat !== undefined
          ? asBool(femaleInHeat)
          : existing.femaleInHeat,
      animalDied:
        animalDied !== undefined ? asBool(animalDied) : existing.animalDied,
      animalSick:
        animalSick !== undefined ? asBool(animalSick) : existing.animalSick,
      strangeBehavior:
        strangeBehavior !== undefined
          ? asBool(strangeBehavior)
          : existing.strangeBehavior,
      dutyInstructions:
        dutyInstructions !== undefined
          ? dutyInstructions
          : existing.dutyInstructions,
      submittedAt,
      updatedAt: new Date().toISOString(),
    };

    await store.upsert(updated);
    res.json(updated);
  } catch (error) {
    console.error("Error updating checklist:", error);
    res
      .status(400)
      .json({ error: "Failed to update checklist", details: String(error) });
  }
});

export default router;