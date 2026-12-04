import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  smallint,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

export const events = pgTable("events", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  memo: text("memo"),
  adminTokenHash: text("admin_token_hash").notNull().unique(),
  deadlineAt: timestamp("deadline_at", { withTimezone: true }),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const candidates = pgTable(
  "candidates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    sortOrder: integer("sort_order").notNull(),
  },
  (t) => [index("candidates_event_idx").on(t.eventId, t.sortOrder)],
);

export const responses = pgTable(
  "responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    comment: text("comment"),
    editTokenHash: text("edit_token_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("responses_event_idx").on(t.eventId, t.createdAt),
    index("responses_edit_token_idx").on(t.editTokenHash),
  ],
);

/** value: 2=○ 1=△ 0=× */
export const answers = pgTable(
  "answers",
  {
    responseId: uuid("response_id")
      .notNull()
      .references(() => responses.id, { onDelete: "cascade" }),
    candidateId: uuid("candidate_id")
      .notNull()
      .references(() => candidates.id, { onDelete: "cascade" }),
    value: smallint("value").notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.responseId, t.candidateId] }),
    index("answers_candidate_idx").on(t.candidateId),
  ],
);
