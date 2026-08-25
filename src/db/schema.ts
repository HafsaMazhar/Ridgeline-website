import {
  pgTable, serial, text, varchar, integer, boolean, timestamp, jsonb,
  pgEnum, uniqueIndex, real,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ===== ENUMS =====
export const roleEnum = pgEnum("role", ["admin", "editor", "writer", "seo", "reviewer"]);
export const statusEnum = pgEnum("status", ["draft", "published", "scheduled"]);
export const calcTypeEnum = pgEnum("calc_type", ["form", "quiz"]);
export const comparisonTypeEnum = pgEnum("comparison_type", ["option_compare", "provider_ranking"]);
export const ownerTypeEnum = pgEnum("owner_type", ["guide", "city", "comparison", "pillar", "calculator"]);

// ===== ADMIN USERS =====
export const adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("writer"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ===== TEAM MEMBERS =====
export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  roleTitle: varchar("role_title", { length: 200 }),
  bio: text("bio"),
  avatarMediaId: integer("avatar_media_id"),
  group: varchar("group", { length: 50 }).notNull().default("editorial"), // editorial | reviewer | custom
  metaChip1: varchar("meta_chip_1", { length: 120 }),
  metaChip2: varchar("meta_chip_2", { length: 120 }),
  sortOrder: integer("sort_order").notNull().default(0),
  linkedAdminUserId: integer("linked_admin_user_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ===== VERTICALS =====
export const verticals = pgTable("verticals", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 60 }).notNull().unique(), // roofing | solar | spray-foam-removal
  name: varchar("name", { length: 100 }).notNull(),
});

// ===== PILLAR PAGES =====
export const pillarPages = pgTable("pillar_pages", {
  id: serial("id").primaryKey(),
  verticalId: integer("vertical_id").notNull().references(() => verticals.id),
  heroHeadline: text("hero_headline"),
  heroSubhead: text("hero_subhead"),
  introCopy: text("intro_copy"),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  ogMediaId: integer("og_media_id"),
  status: statusEnum("status").notNull().default("draft"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const pillarTopics = pgTable("pillar_topics", {
  id: serial("id").primaryKey(),
  pillarPageId: integer("pillar_page_id").notNull().references(() => pillarPages.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  linkTarget: varchar("link_target", { length: 300 }),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ===== CALCULATORS =====
export const calculators = pgTable("calculators", {
  id: serial("id").primaryKey(),
  verticalId: integer("vertical_id").notNull().references(() => verticals.id),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  type: calcTypeEnum("type").notNull().default("form"),
  introCopy: text("intro_copy"),
  ctaLabel: varchar("cta_label", { length: 120 }).default("Compare quotes"),
  relatedCalculatorIds: jsonb("related_calculator_ids").$type<number[]>().default([]),
  // formula config: PLACEHOLDER pricing logic per Gap G3 — admin-editable coefficients, not verified real-world pricing
  formula: jsonb("formula").$type<Record<string, unknown>>().default({}),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  status: statusEnum("status").notNull().default("draft"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const calculatorFields = pgTable("calculator_fields", {
  id: serial("id").primaryKey(),
  calculatorId: integer("calculator_id").notNull().references(() => calculators.id, { onDelete: "cascade" }),
  label: varchar("label", { length: 150 }).notNull(),
  fieldKey: varchar("field_key", { length: 80 }).notNull(), // used in formula lookups
  fieldType: varchar("field_type", { length: 30 }).notNull(), // select | text | zip | slider
  options: jsonb("options").$type<{ label: string; value: string; weight?: number }[]>().default([]),
  min: real("min"),
  max: real("max"),
  step: real("step"),
  defaultValue: varchar("default_value", { length: 100 }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const calculatorOutcomes = pgTable("calculator_outcomes", {
  id: serial("id").primaryKey(),
  calculatorId: integer("calculator_id").notNull().references(() => calculators.id, { onDelete: "cascade" }),
  conditionKey: varchar("condition_key", { length: 150 }).notNull(), // branch/answer path
  resultHeadline: varchar("result_headline", { length: 200 }),
  resultCopy: text("result_copy"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const costBenchmarkRows = pgTable("cost_benchmark_rows", {
  id: serial("id").primaryKey(),
  calculatorId: integer("calculator_id").references(() => calculators.id, { onDelete: "cascade" }),
  cityId: integer("city_id"),
  materialOrOption: varchar("material_or_option", { length: 150 }).notNull(),
  priceLow: real("price_low"),
  priceHigh: real("price_high"),
  lifespanOrNote: varchar("lifespan_or_note", { length: 200 }),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ===== GUIDES =====
export const guides = pgTable("guides", {
  id: serial("id").primaryKey(),
  verticalId: integer("vertical_id").notNull().references(() => verticals.id),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 250 }).notNull(),
  dek: text("dek"),
  body: text("body"), // rich text (HTML/markdown)
  authorId: integer("author_id").references(() => adminUsers.id),
  reviewedById: integer("reviewed_by_id").references(() => teamMembers.id),
  embeddedCalculatorId: integer("embedded_calculator_id").references(() => calculators.id),
  minRead: integer("min_read").default(5),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  ogMediaId: integer("og_media_id"),
  publishedAt: timestamp("published_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  status: statusEnum("status").notNull().default("draft"),
});

// ===== COMPARISON PAGES =====
export const comparisonPages = pgTable("comparison_pages", {
  id: serial("id").primaryKey(),
  verticalId: integer("vertical_id").notNull().references(() => verticals.id),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 250 }).notNull(),
  introCopy: text("intro_copy"),
  type: comparisonTypeEnum("type").notNull().default("option_compare"),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  status: statusEnum("status").notNull().default("draft"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const comparisonOptions = pgTable("comparison_options", {
  id: serial("id").primaryKey(),
  comparisonPageId: integer("comparison_page_id").notNull().references(() => comparisonPages.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  verdictCopy: text("verdict_copy"),
  specRows: jsonb("spec_rows").$type<{ label: string; value: string }[]>().default([]),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ===== PROVIDERS / CITIES =====
export const providers = pgTable("providers", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  logoMediaId: integer("logo_media_id"),
  affiliateUrl: varchar("affiliate_url", { length: 400 }),
  specialtyTags: jsonb("specialty_tags").$type<string[]>().default([]),
  rating: real("rating"),
  reviewCount: integer("review_count").default(0),
  responseTimeNote: varchar("response_time_note", { length: 150 }),
});

export const cities = pgTable("cities", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  state: varchar("state", { length: 60 }).notNull(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  atAGlanceStats: jsonb("at_a_glance_stats").$type<{ label: string; value: string }[]>().default([]),
  localEditorialCopy: text("local_editorial_copy"),
  stateParentSlug: varchar("state_parent_slug", { length: 100 }),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  status: statusEnum("status").notNull().default("draft"),
});

export const cityProviderRankings = pgTable("city_provider_rankings", {
  id: serial("id").primaryKey(),
  cityId: integer("city_id").notNull().references(() => cities.id, { onDelete: "cascade" }),
  providerId: integer("provider_id").notNull().references(() => providers.id, { onDelete: "cascade" }),
  rankPosition: integer("rank_position").notNull(),
  badgeLabel: varchar("badge_label", { length: 80 }),
});

// ===== FAQ =====
export const faqItems = pgTable("faq_items", {
  id: serial("id").primaryKey(),
  ownerType: ownerTypeEnum("owner_type").notNull(),
  ownerId: integer("owner_id").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ===== PAGE BUILDER =====
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  metaTitle: varchar("meta_title", { length: 160 }),
  metaDescription: varchar("meta_description", { length: 320 }),
  ogMediaId: integer("og_media_id"),
  status: statusEnum("status").notNull().default("draft"),
  scheduledAt: timestamp("scheduled_at"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const pageBlocks = pgTable("page_blocks", {
  id: serial("id").primaryKey(),
  pageId: integer("page_id").notNull().references(() => pages.id, { onDelete: "cascade" }),
  blockType: varchar("block_type", { length: 50 }).notNull(),
  config: jsonb("config").$type<Record<string, unknown>>().default({}),
  sortOrder: integer("sort_order").notNull().default(0),
});

// ===== SITE-WIDE =====
export const navItems = pgTable("nav_items", {
  id: serial("id").primaryKey(),
  label: varchar("label", { length: 100 }).notNull(),
  linkTarget: varchar("link_target", { length: 300 }).notNull(),
  groupLabel: varchar("group_label", { length: 100 }),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const footerItems = pgTable("footer_items", {
  id: serial("id").primaryKey(),
  label: varchar("label", { length: 100 }).notNull(),
  linkTarget: varchar("link_target", { length: 300 }).notNull(),
  groupLabel: varchar("group_label", { length: 100 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const adSlots = pgTable("ad_slots", {
  id: serial("id").primaryKey(),
  placementKey: varchar("placement_key", { length: 50 }).notNull().unique(), // post_scroll | in_feed | sidebar_rail | mobile_sticky
  adNetworkTag: text("ad_network_tag"),
  imageMediaId: integer("image_media_id"),
  enabled: boolean("enabled").notNull().default(true),
});

// ===== LEADS =====
export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  reason: varchar("reason", { length: 150 }).notNull(),
  message: text("message").notNull(),
  sourcePage: varchar("source_page", { length: 300 }),
  ipHash: varchar("ip_hash", { length: 128 }),
  handled: boolean("handled").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ===== MEDIA =====
export const mediaLibrary = pgTable("media_library", {
  id: serial("id").primaryKey(),
  fileUrl: text("file_url").notNull(),
  webpUrl: text("webp_url"),
  altText: text("alt_text").notNull(),
  uploadedBy: integer("uploaded_by").references(() => adminUsers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ===== VERSIONING =====
export const contentVersions = pgTable("content_versions", {
  id: serial("id").primaryKey(),
  ownerType: varchar("owner_type", { length: 40 }).notNull(), // guide | legal_page | calculator | comparison_page
  ownerId: integer("owner_id").notNull(),
  snapshot: jsonb("snapshot").$type<Record<string, unknown>>().notNull(),
  editedBy: integer("edited_by").references(() => adminUsers.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ===== LEGAL / SINGLE-INSTANCE PAGES =====
export const legalPages = pgTable("legal_pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(), // privacy-policy | terms-of-use | affiliate-disclosure | editorial-policy | about
  title: varchar("title", { length: 200 }).notNull(),
  body: text("body").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ===== SITE SETTINGS =====
export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value"),
});

// ===== RELATIONS =====
export const verticalsRelations = relations(verticals, ({ many }) => ({
  guides: many(guides),
  calculators: many(calculators),
  comparisonPages: many(comparisonPages),
  pillarPages: many(pillarPages),
}));

export const pillarPagesRelations = relations(pillarPages, ({ one, many }) => ({
  vertical: one(verticals, { fields: [pillarPages.verticalId], references: [verticals.id] }),
  topics: many(pillarTopics),
}));

export const calculatorsRelations = relations(calculators, ({ one, many }) => ({
  vertical: one(verticals, { fields: [calculators.verticalId], references: [verticals.id] }),
  fields: many(calculatorFields),
  outcomes: many(calculatorOutcomes),
  benchmarkRows: many(costBenchmarkRows),
}));

export const guidesRelations = relations(guides, ({ one }) => ({
  vertical: one(verticals, { fields: [guides.verticalId], references: [verticals.id] }),
  reviewedBy: one(teamMembers, { fields: [guides.reviewedById], references: [teamMembers.id] }),
  embeddedCalculator: one(calculators, { fields: [guides.embeddedCalculatorId], references: [calculators.id] }),
}));

export const comparisonPagesRelations = relations(comparisonPages, ({ one, many }) => ({
  vertical: one(verticals, { fields: [comparisonPages.verticalId], references: [verticals.id] }),
  options: many(comparisonOptions),
}));

export const citiesRelations = relations(cities, ({ many }) => ({
  rankings: many(cityProviderRankings),
}));

export const providersRelations = relations(providers, ({ many }) => ({
  rankings: many(cityProviderRankings),
}));

export const cityProviderRankingsRelations = relations(cityProviderRankings, ({ one }) => ({
  city: one(cities, { fields: [cityProviderRankings.cityId], references: [cities.id] }),
  provider: one(providers, { fields: [cityProviderRankings.providerId], references: [providers.id] }),
}));

export const pagesRelations = relations(pages, ({ many }) => ({
  blocks: many(pageBlocks),
}));
