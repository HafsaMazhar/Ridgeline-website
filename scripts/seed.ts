import "dotenv/config";
import { db } from "../src/db";
import {
  verticals, pillarPages, pillarTopics, calculators, calculatorFields, calculatorOutcomes,
  guides, comparisonPages, comparisonOptions, cities, teamMembers, legalPages,
  navItems, footerItems, adSlots, siteSettings, adminUsers, providers, cityProviderRankings,
  faqItems,
} from "../src/db/schema";
import { hashPassword } from "../src/lib/auth";

async function main() {
  console.log("Seeding Ridgeline…");

  // ===== VERTICALS =====
  const [roofing, solar, sprayFoam] = await db.insert(verticals).values([
    { slug: "roofing", name: "Roofing" },
    { slug: "solar", name: "Solar" },
    { slug: "spray-foam-removal", name: "Spray Foam Removal" },
  ]).returning();

  // ===== ADMIN USERS (5 roles, matching the admin-console mockup) =====
  const devPassword = await hashPassword("ridgeline-dev-2026");
  const [adminUser, editorUser, writerUser, seoUser, reviewerUser] = await db.insert(adminUsers).values([
    { name: "Dana Whitfield", email: "dana@ridgeline.co", passwordHash: devPassword, role: "admin" },
    { name: "Priya Anand", email: "priya@ridgeline.co", passwordHash: devPassword, role: "editor" },
    { name: "Marcus Lee", email: "marcus@ridgeline.co", passwordHash: devPassword, role: "writer" },
    { name: "Sofia Reyes", email: "sofia@ridgeline.co", passwordHash: devPassword, role: "seo" },
    { name: "Tom Baird", email: "tom@ridgeline.co", passwordHash: devPassword, role: "reviewer" },
  ]).returning();

  // ===== TEAM MEMBERS (public-facing, from contributor-bios.html) =====
  const teamRows = await db.insert(teamMembers).values([
    {
      name: "Priya Anand", roleTitle: "Editorial Director", group: "editorial",
      bio: "Priya leads Ridgeline's editorial desk and sets the cost-research methodology used across every guide and calculator on the site.",
      metaChip1: "8 yrs home-services journalism", metaChip2: "Former Consumer Reports", sortOrder: 0,
      linkedAdminUserId: editorUser.id,
    },
    {
      name: "Marcus Lee", roleTitle: "Staff Writer, Roofing & Solar", group: "editorial",
      bio: "Marcus writes Ridgeline's roofing and solar cost guides, pulling from contractor interviews and state-by-state permit data.",
      metaChip1: "120+ guides published", sortOrder: 1, linkedAdminUserId: writerUser.id,
    },
    {
      name: "Tom Baird", roleTitle: "Licensed Roofing Contractor", group: "reviewer",
      bio: "Tom has run a residential roofing crew in Texas for 19 years and reviews Ridgeline's roofing cost benchmarks for real-world accuracy.",
      metaChip1: "Licensed GC, TX #048213", metaChip2: "19 yrs in the field", sortOrder: 2, linkedAdminUserId: reviewerUser.id,
    },
    {
      name: "Renee Okafor", roleTitle: "Spray Foam Removal Specialist", group: "reviewer",
      bio: "Renee runs an insulation remediation company and reviews Ridgeline's spray foam removal and mold add-on cost figures.",
      metaChip1: "Certified building envelope specialist", sortOrder: 3,
    },
  ]).returning();
  const [priya, marcus, tom] = teamRows;

  // ===== PILLAR PAGES =====
  const [pillarRoofing, pillarSolar, pillarSprayFoam] = await db.insert(pillarPages).values([
    {
      verticalId: roofing.id, status: "published",
      heroHeadline: "Roofing", heroSubhead: "Replacement, repair and material cost guides — reviewed by a licensed roofing contractor.",
      introCopy: "From a single storm-damaged section to a full tear-off, we break down what roofing actually costs by material, region and roof size — with calculators that give you a real range in under a minute.",
      metaTitle: "Roofing Cost Guides & Calculators — Ridgeline", metaDescription: "Roof replacement, repair, gutter and lifespan calculators plus editorial cost guides, reviewed by a licensed contractor.",
    },
    {
      verticalId: solar.id, status: "published",
      heroHeadline: "Solar Systems", heroSubhead: "Savings, payback and financing calculators for 2026 — after the federal 25D credit changed.",
      introCopy: "Solar math changed in 2026. We rebuilt every calculator around the current incentive landscape so you can see real payback periods, not pre-2026 marketing numbers.",
      metaTitle: "Solar Cost Guides & Calculators — Ridgeline", metaDescription: "Solar savings, system size, battery and financing calculators, plus guides on incentives and the 25D credit changes.",
    },
    {
      verticalId: sprayFoam.id, status: "published",
      heroHeadline: "Spray Foam Insulation Removal", heroSubhead: "What removal actually costs, and how to tell if you even need it.",
      introCopy: "Spray foam removal is one of the least-understood line items in home renovation. Our tools start with diagnosis — do you actually need removal — before ever showing a price.",
      metaTitle: "Spray Foam Removal Cost Guides & Calculators — Ridgeline", metaDescription: "Spray foam removal cost calculators, open- vs closed-cell identification tools, and mold remediation add-on pricing.",
    },
  ]).returning();

  await db.insert(pillarTopics).values([
    { pillarPageId: pillarRoofing.id, title: "Roof Replacement", description: "Full tear-off and re-roof costs by material.", linkTarget: "/calculators/roof-replacement-calculator", sortOrder: 0 },
    { pillarPageId: pillarRoofing.id, title: "Roof Repair", description: "Smaller, targeted repair pricing.", linkTarget: "/calculators/roof-repair-estimator", sortOrder: 1 },
    { pillarPageId: pillarRoofing.id, title: "Gutters & Gutter Guards", description: "Gutter replacement and guard add-on costs.", linkTarget: "/calculators/gutter-calculator", sortOrder: 2 },
    { pillarPageId: pillarRoofing.id, title: "Material Comparison", description: "Metal vs. asphalt vs. tile, side by side.", linkTarget: "/compare/metal-vs-asphalt-vs-tile", sortOrder: 3 },
    { pillarPageId: pillarSolar.id, title: "Savings & Payback", description: "See your break-even year and 25-year savings.", linkTarget: "/calculators/solar-system-size-estimator", sortOrder: 0 },
    { pillarPageId: pillarSolar.id, title: "Battery & Backup", description: "Size a battery system for your usage.", linkTarget: "/calculators/solar-battery-calculator", sortOrder: 1 },
    { pillarPageId: pillarSolar.id, title: "Buy vs. Loan vs. Lease", description: "Compare ownership paths over 25 years.", linkTarget: "/compare/solar-buy-loan-lease", sortOrder: 2 },
    { pillarPageId: pillarSprayFoam.id, title: "Removal Cost Calculator", description: "The flagship spray foam removal estimator.", linkTarget: "/calculators/spray-foam-removal-calculator", sortOrder: 0 },
    { pillarPageId: pillarSprayFoam.id, title: "Do I Even Need Removal?", description: "60-second diagnostic quiz.", linkTarget: "/calculators/foam-problem-diagnoser", sortOrder: 1 },
  ]);

  // ===== CALCULATORS =====
  // NOTE: every `formula` below is a PLACEHOLDER (Gap G3) — base/multipliers are back-calculated
  // from the static example numbers shown in the original mockups so the site "feels right",
  // not verified real-world contractor pricing. Swap via the admin Calculators panel.
  const calcDefs = [
    {
      vertical: roofing, slug: "roof-replacement-calculator", name: "Roof Replacement Cost Calculator", type: "form" as const,
      introCopy: "Full tear-off and re-roof pricing by material and roof size.",
      formula: { kind: "form", base: 4200, perUnit: { roofSize: 4.2 }, optionMultipliers: { material: { asphalt: 1, metal: 1.7, tile: 2.1, wood_shake: 1.9 }, pitch: { low: 1, moderate: 1.12, steep: 1.3 } }, rangeSpread: 0.12, resultUnitLabel: "$" },
      fields: [
        { label: "Roof size", fieldKey: "roofSize", fieldType: "slider", min: 1000, max: 4000, step: 100, defaultValue: "1800", sortOrder: 0 },
        { label: "Material", fieldKey: "material", fieldType: "select", options: [{ label: "Asphalt shingles", value: "asphalt" }, { label: "Metal", value: "metal" }, { label: "Tile", value: "tile" }, { label: "Wood shake", value: "wood_shake" }], defaultValue: "asphalt", sortOrder: 1 },
        { label: "Roof pitch", fieldKey: "pitch", fieldType: "select", options: [{ label: "Low slope", value: "low" }, { label: "Moderate", value: "moderate" }, { label: "Steep", value: "steep" }], defaultValue: "moderate", sortOrder: 2 },
      ],
    },
    {
      vertical: roofing, slug: "roof-repair-estimator", name: "Roof Repair Cost Estimator", type: "form" as const,
      introCopy: "For smaller, targeted repairs rather than a full replacement.",
      formula: { kind: "form", base: 320, perUnit: { affectedArea: 3.1 }, optionMultipliers: { severity: { minor: 1, moderate: 1.6, major: 2.4 } }, rangeSpread: 0.35, resultUnitLabel: "$" },
      fields: [
        { label: "Affected area", fieldKey: "affectedArea", fieldType: "slider", min: 10, max: 300, step: 10, defaultValue: "80", sortOrder: 0 },
        { label: "Severity", fieldKey: "severity", fieldType: "select", options: [{ label: "Minor — a few shingles", value: "minor" }, { label: "Moderate — visible leak", value: "moderate" }, { label: "Major — structural", value: "major" }], defaultValue: "moderate", sortOrder: 1 },
      ],
    },
    {
      vertical: roofing, slug: "tool-roof-estimate", name: "Address-Based Instant Roof Estimate", type: "form" as const,
      introCopy: "Flagship address-based tool — enter your address for an instant estimate range.",
      formula: { kind: "form", base: 4600, perUnit: { roofSize: 4.4 }, optionMultipliers: { material: { asphalt: 1, metal: 1.7, tile: 2.1 } }, rangeSpread: 0.14, resultUnitLabel: "$" },
      fields: [
        { label: "Roof size (est. from address)", fieldKey: "roofSize", fieldType: "slider", min: 1000, max: 4000, step: 100, defaultValue: "2000", sortOrder: 0 },
        { label: "Material", fieldKey: "material", fieldType: "select", options: [{ label: "Asphalt shingles", value: "asphalt" }, { label: "Metal", value: "metal" }, { label: "Tile", value: "tile" }], defaultValue: "asphalt", sortOrder: 1 },
      ],
    },
    {
      vertical: roofing, slug: "roof-lifespan-estimator", name: "Roof Age / Lifespan Estimator", type: "form" as const,
      introCopy: "See roughly how many years of service life your roof has left.",
      formula: { kind: "form", base: 22, optionMultipliers: { material: { asphalt: 0.8, metal: 1.8, tile: 2.1 } }, perUnit: { roofAge: -1 }, rangeSpread: 0.2, resultUnitLabel: "years remaining" },
      fields: [
        { label: "Roof material", fieldKey: "material", fieldType: "select", options: [{ label: "Asphalt shingles", value: "asphalt" }, { label: "Metal", value: "metal" }, { label: "Tile", value: "tile" }], defaultValue: "asphalt", sortOrder: 0 },
        { label: "Roof age (years)", fieldKey: "roofAge", fieldType: "slider", min: 0, max: 40, step: 1, defaultValue: "8", sortOrder: 1 },
      ],
    },
    {
      vertical: roofing, slug: "gutter-calculator", name: "Gutter & Gutter-Guard Cost Calculator", type: "form" as const,
      introCopy: "Common roofing add-on — price gutters and optional guards together.",
      formula: { kind: "form", base: 400, perUnit: { linearFeet: 9.5 }, optionMultipliers: { addGuards: { yes: 1.55, no: 1 } }, rangeSpread: 0.22, resultUnitLabel: "$" },
      fields: [
        { label: "Linear feet of gutter", fieldKey: "linearFeet", fieldType: "slider", min: 80, max: 400, step: 10, defaultValue: "160", sortOrder: 0 },
        { label: "Add gutter guards?", fieldKey: "addGuards", fieldType: "select", options: [{ label: "Yes", value: "yes" }, { label: "No", value: "no" }], defaultValue: "yes", sortOrder: 1 },
      ],
    },
    {
      vertical: sprayFoam, slug: "re-insulation-calculator", name: "Re-Insulation Cost Calculator", type: "form" as const,
      introCopy: "What comes after removal — re-insulating the space.",
      formula: { kind: "form", base: 400, perUnit: { areaSqft: 1.55 }, optionMultipliers: { insulationType: { fiberglass_batt: 1, blown_cellulose: 1.2, new_spray_foam: 1.9 } }, rangeSpread: 0.27, resultUnitLabel: "$" },
      fields: [
        { label: "Area to re-insulate", fieldKey: "areaSqft", fieldType: "slider", min: 200, max: 3000, step: 100, defaultValue: "1400", sortOrder: 0 },
        { label: "New insulation type", fieldKey: "insulationType", fieldType: "select", options: [{ label: "Fiberglass batt", value: "fiberglass_batt" }, { label: "Blown cellulose", value: "blown_cellulose" }, { label: "New spray foam", value: "new_spray_foam" }], defaultValue: "fiberglass_batt", sortOrder: 1 },
      ],
    },
    {
      vertical: sprayFoam, slug: "removal-before-reroof-estimator", name: "Removal-Before-Reroof Estimator", type: "form" as const,
      introCopy: "Bridges two verticals — what it costs to remove foam before a re-roof.",
      formula: { kind: "form", base: 2400, perUnit: { roofSize: 1.9 }, rangeSpread: 0.13, resultUnitLabel: "$" },
      fields: [
        { label: "Roof size (sq. ft. of foam deck)", fieldKey: "roofSize", fieldType: "slider", min: 800, max: 4000, step: 100, defaultValue: "1800", sortOrder: 0 },
      ],
    },
    {
      vertical: sprayFoam, slug: "spray-foam-removal-calculator", name: "Spray Foam Removal Cost Calculator", type: "form" as const,
      introCopy: "The flagship tool — full removal pricing by area and foam type.",
      formula: { kind: "form", base: 1500, perUnit: { areaSqft: 2.9 }, optionMultipliers: { foamType: { open_cell: 1, closed_cell: 1.35 } }, rangeSpread: 0.2, resultUnitLabel: "$" },
      fields: [
        { label: "Area of foam", fieldKey: "areaSqft", fieldType: "slider", min: 300, max: 3000, step: 100, defaultValue: "1200", sortOrder: 0 },
        { label: "Foam type", fieldKey: "foamType", fieldType: "select", options: [{ label: "Open-cell", value: "open_cell" }, { label: "Closed-cell", value: "closed_cell" }], defaultValue: "closed_cell", sortOrder: 1 },
      ],
    },
    {
      vertical: sprayFoam, slug: "mold-remediation-addon", name: "Mold Remediation Cost Add-On", type: "form" as const,
      introCopy: "Common removal add-on when mold turns up during inspection.",
      formula: { kind: "form", base: 300, perUnit: { affectedArea: 4.3 }, optionMultipliers: { severity: { mild: 0.75, moderate: 1, severe: 1.6 } }, rangeSpread: 0.29, resultUnitLabel: "$" },
      fields: [
        { label: "Affected area", fieldKey: "affectedArea", fieldType: "slider", min: 50, max: 750, step: 10, defaultValue: "180", sortOrder: 0 },
        { label: "Severity", fieldKey: "severity", fieldType: "select", options: [{ label: "Mild", value: "mild" }, { label: "Moderate", value: "moderate" }, { label: "Severe", value: "severe" }], defaultValue: "moderate", sortOrder: 1 },
      ],
    },
    {
      vertical: roofing, slug: "financing-calculator", name: "Financing / Monthly Payment Calculator", type: "form" as const,
      introCopy: "Works with any project total — see a monthly payment estimate.",
      formula: { kind: "form", base: 11200, optionMultipliers: { term: { "60": 0.0203, "84": 0.0155, "120": 0.0126 } }, rangeSpread: 0.03, resultUnitLabel: "$/mo" },
      fields: [
        { label: "Project total", fieldKey: "base", fieldType: "slider", min: 2000, max: 40000, step: 500, defaultValue: "11200", sortOrder: 0 },
        { label: "Term (months)", fieldKey: "term", fieldType: "select", options: [{ label: "60 mo (9.9% APR)", value: "60" }, { label: "84 mo", value: "84" }, { label: "120 mo", value: "120" }], defaultValue: "60", sortOrder: 1 },
      ],
    },
    {
      vertical: solar, slug: "solar-system-size-estimator", name: "System Size & Panel-Count Estimator", type: "form" as const,
      introCopy: "Two inputs get you a system size and panel count in seconds.",
      formula: { kind: "form", base: 0, perUnit: { monthlyBill: 0.039 }, rangeSpread: 0.1, resultUnitLabel: "kW" },
      fields: [
        { label: "Monthly bill", fieldKey: "monthlyBill", fieldType: "slider", min: 50, max: 650, step: 10, defaultValue: "210", sortOrder: 0 },
        { label: "Usable roof area", fieldKey: "roofArea", fieldType: "slider", min: 400, max: 2800, step: 100, defaultValue: "1100", sortOrder: 1 },
      ],
    },
    {
      vertical: solar, slug: "solar-battery-calculator", name: "Battery / Backup Calculator", type: "form" as const,
      introCopy: "Size a backup battery for your household usage.",
      formula: { kind: "form", base: 2, perUnit: { backupHours: 0.65 }, rangeSpread: 0.08, resultUnitLabel: "kWh" },
      fields: [
        { label: "Desired backup hours", fieldKey: "backupHours", fieldType: "slider", min: 4, max: 24, step: 1, defaultValue: "12", sortOrder: 0 },
      ],
    },
    {
      vertical: solar, slug: "solar-co2-impact-calculator", name: "CO2 / Environmental Impact Calculator", type: "form" as const,
      introCopy: "See what your system offsets every year, in easier-to-picture terms.",
      formula: { kind: "form", base: 0, perUnit: { systemSize: 1.08 }, rangeSpread: 0.05, resultUnitLabel: "tons CO2/yr" },
      fields: [
        { label: "System size", fieldKey: "systemSize", fieldType: "slider", min: 3, max: 18, step: 0.5, defaultValue: "7.8", sortOrder: 0 },
      ],
    },
    {
      vertical: solar, slug: "solar-ev-charger-calculator", name: "EV Charger Savings Calculator", type: "form" as const,
      introCopy: "See what pairing solar with an EV charger saves.",
      formula: { kind: "form", base: 0, perUnit: { annualMiles: 0.076 }, optionMultipliers: { solarOffsetPct: { "90": 1, "50": 0.6, "10": 0.2 } }, rangeSpread: 0.1, resultUnitLabel: "$/yr" },
      fields: [
        { label: "Annual miles driven", fieldKey: "annualMiles", fieldType: "slider", min: 4000, max: 20000, step: 500, defaultValue: "12000", sortOrder: 0 },
        { label: "% charged from solar", fieldKey: "solarOffsetPct", fieldType: "select", options: [{ label: "90%", value: "90" }, { label: "50%", value: "50" }, { label: "10%", value: "10" }], defaultValue: "90", sortOrder: 1 },
      ],
    },
    {
      vertical: solar, slug: "solar-net-metering-calculator", name: "Net-Metering Value Calculator", type: "form" as const,
      introCopy: "See exactly what your exported power is worth under your utility's actual policy.",
      formula: { kind: "form", base: 0, perUnit: { exportedEnergy: 0.098 }, optionMultipliers: { policy: { net_billing_70: 1, full_retail: 1.43, avoided_cost: 0.4 } }, rangeSpread: 0.06, resultUnitLabel: "$/yr" },
      fields: [
        { label: "Exported energy (kWh/yr)", fieldKey: "exportedEnergy", fieldType: "slider", min: 1000, max: 13000, step: 200, defaultValue: "4200", sortOrder: 0 },
        { label: "Utility policy", fieldKey: "policy", fieldType: "select", options: [{ label: "Net billing, 70% credit", value: "net_billing_70" }, { label: "Full retail net metering (1:1)", value: "full_retail" }, { label: "Avoided-cost / wholesale", value: "avoided_cost" }], defaultValue: "net_billing_70", sortOrder: 1 },
      ],
    },
    {
      vertical: sprayFoam, slug: "energy-bill-rvalue-tool", name: "Energy-Bill Impact / R-Value Tool", type: "form" as const,
      introCopy: "See how much a low R-value is costing you annually.",
      formula: { kind: "form", base: 0, perUnit: { squareFootage: 0.23 }, rangeSpread: 0.2, resultUnitLabel: "$/yr" },
      fields: [
        { label: "Home square footage", fieldKey: "squareFootage", fieldType: "slider", min: 600, max: 4000, step: 100, defaultValue: "1800", sortOrder: 0 },
      ],
    },
  ];

  const insertedCalcs: Record<string, typeof calculators.$inferSelect> = {};
  for (const c of calcDefs) {
    const [row] = await db.insert(calculators).values({
      verticalId: c.vertical.id, slug: c.slug, name: c.name, type: c.type,
      introCopy: c.introCopy, formula: c.formula, status: "published",
      metaTitle: `${c.name} — Ridgeline`, metaDescription: c.introCopy,
    }).returning();
    insertedCalcs[c.slug] = row;
    await db.insert(calculatorFields).values(c.fields.map((f) => ({ ...f, calculatorId: row.id })));
  }

  // ===== QUIZ CALCULATORS =====
  const quizDefs = [
    {
      vertical: sprayFoam, slug: "foam-type-identifier", name: "Open- vs. Closed-Cell Foam Identifier",
      introCopy: "Three quick questions about how it looks and feels tell you which type you have.",
      fields: [
        { label: "How does it feel when you press it?", fieldKey: "texture", fieldType: "select", options: [{ label: "Soft and spongy", value: "soft_spongy" }, { label: "Rigid and dense", value: "rigid" }], defaultValue: "rigid", sortOrder: 0 },
        { label: "What color is it?", fieldKey: "color", fieldType: "select", options: [{ label: "White/off-white", value: "white" }, { label: "Cream/yellow", value: "cream_yellow" }, { label: "Tan/light brown", value: "tan" }], defaultValue: "cream_yellow", sortOrder: 1 },
        { label: "Thumb compression test", fieldKey: "compression", fieldType: "select", options: [{ label: "Compresses easily", value: "compresses" }, { label: "Doesn't compress", value: "no_compress" }], defaultValue: "no_compress", sortOrder: 2 },
      ],
      outcomes: [
        { conditionKey: "rigid|no_compress", resultHeadline: "Likely type: Closed-cell foam", resultCopy: "Rigid, dense texture and no compression under thumb pressure are characteristic of closed-cell's tightly packed structure." },
        { conditionKey: "soft_spongy|compresses", resultHeadline: "Likely type: Open-cell foam", resultCopy: "A soft, spongy texture that compresses easily points to open-cell foam's looser cell structure." },
      ],
    },
    {
      vertical: sprayFoam, slug: "foam-problem-diagnoser", name: '"Should This Foam Come Out?" Problem Diagnoser',
      introCopy: "A 60-second, plain-English quiz on whether removal is actually necessary.",
      fields: [
        { label: "What symptoms are you seeing?", fieldKey: "symptom", fieldType: "select", options: [{ label: "Musty smell", value: "smell" }, { label: "Visible mold", value: "mold" }, { label: "Roof deck deterioration", value: "deck_damage" }, { label: "Nothing — just curious", value: "none" }], defaultValue: "mold", sortOrder: 0 },
        { label: "How old is the installation?", fieldKey: "age", fieldType: "select", options: [{ label: "Under 5 years", value: "new" }, { label: "5–15 years", value: "mid" }, { label: "Over 15 years", value: "old" }], defaultValue: "mid", sortOrder: 1 },
      ],
      outcomes: [
        { conditionKey: "mold", resultHeadline: "Removal is likely necessary", resultCopy: "Visible mold on or near spray foam usually means moisture is trapped underneath — that typically requires removal, not just surface treatment." },
        { conditionKey: "deck_damage", resultHeadline: "Removal is likely necessary", resultCopy: "Deck deterioration under foam is a structural concern — removal is almost always required before repair." },
        { conditionKey: "smell", resultHeadline: "Get it inspected before removing", resultCopy: "A musty smell alone doesn't always mean removal — but it does mean a professional inspection is worth the cost before assuming the worst." },
        { conditionKey: "none", resultHeadline: "No removal needed right now", resultCopy: "Without symptoms, there's no reason to remove functioning spray foam — keep an eye out for the signs above." },
      ],
    },
    {
      vertical: roofing, slug: "repair-vs-replace-checker", name: '"Repair vs. Replace?" Checker',
      introCopy: "A 60-second quiz for a clear recommendation on your roof.",
      fields: [
        { label: "Roof age", fieldKey: "age", fieldType: "select", options: [{ label: "Under 10 years", value: "new" }, { label: "10–20 years", value: "mid" }, { label: "Over 20 years", value: "old" }], defaultValue: "mid", sortOrder: 0 },
        { label: "Extent of damage", fieldKey: "damage", fieldType: "select", options: [{ label: "Isolated (one area)", value: "isolated" }, { label: "Widespread", value: "widespread" }], defaultValue: "isolated", sortOrder: 1 },
      ],
      outcomes: [
        { conditionKey: "old|widespread", resultHeadline: "Recommendation: Replace", resultCopy: "An older roof with widespread damage is usually past the point where repair makes financial sense — replacement resets your warranty clock too." },
        { conditionKey: "new|isolated", resultHeadline: "Recommendation: Repair", resultCopy: "A newer roof with isolated damage is a textbook repair case — no need to replace the whole system yet." },
      ],
    },
    {
      vertical: solar, slug: "solar-incentive-checker", name: "State Incentive & Net-Metering Checker",
      introCopy: "The main affiliate-adjacent quiz — see which incentives apply where you live.",
      fields: [
        { label: "What state are you in?", fieldKey: "state", fieldType: "select", options: [{ label: "Texas", value: "texas" }, { label: "California", value: "california" }, { label: "Other", value: "other" }], defaultValue: "texas", sortOrder: 0 },
      ],
      outcomes: [
        { conditionKey: "texas", resultHeadline: "Texas: no state solar tax credit, net billing varies by utility", resultCopy: "Texas has no statewide solar tax credit — incentives here come from individual utility net-metering programs, which vary a lot. Check your specific utility's policy." },
        { conditionKey: "california", resultHeadline: "California: SGIP battery rebate may apply", resultCopy: "California doesn't have a blanket state solar credit either, but the Self-Generation Incentive Program (SGIP) can offset battery costs meaningfully." },
        { conditionKey: "other", resultHeadline: "Check your state energy office", resultCopy: "Incentives vary widely by state — your state energy office or utility website is the best source of current, exact figures." },
      ],
    },
  ];

  for (const q of quizDefs) {
    const [row] = await db.insert(calculators).values({
      verticalId: q.vertical.id, slug: q.slug, name: q.name, type: "quiz",
      introCopy: q.introCopy, formula: {}, status: "published",
      metaTitle: `${q.name} — Ridgeline`, metaDescription: q.introCopy,
    }).returning();
    insertedCalcs[q.slug] = row;
    await db.insert(calculatorFields).values(q.fields.map((f) => ({ ...f, calculatorId: row.id })));
    await db.insert(calculatorOutcomes).values(q.outcomes.map((o, i) => ({ ...o, calculatorId: row.id, sortOrder: i })));
  }

  // ===== GUIDES =====
  const guideDefs = [
    {
      vertical: roofing, slug: "guide-new-roof-cost-2026", title: "How Much Does a New Roof Cost in 2026? Real Numbers by Material",
      dek: "A full breakdown of 2026 roof replacement costs by material, region and roof size.",
      body: `<p>The honest answer is: it depends heavily on material. Asphalt shingle replacement on an average-size home typically lands in the $8,900–$12,600 range, while metal and tile run meaningfully higher due to both material and labor costs.</p>
<p>Material choice isn't just about upfront price — it's a lifespan trade-off. Asphalt shingles typically last 18–25 years, metal roofing 40–70 years, and tile 50+ years with proper maintenance. When you divide total cost by expected lifespan, the "expensive" materials often come out ahead on a cost-per-year basis.</p>
<p>Regional labor costs vary too. Coastal and high-cost-of-living metros tend to run 15–30% above the national average shown in our calculator, while rural areas can run below it.</p>
<p>Use the Roof Replacement Cost Calculator above to get a number specific to your roof size and material choice.</p>`,
      reviewedBy: tom, authorId: marcus.id, embeddedCalculator: "roof-replacement-calculator", minRead: 7,
    },
    {
      vertical: roofing, slug: "guide-early-roof-leak-signs", title: "How to Spot Early Roof Leak Signs",
      dek: "Catching a leak early is the difference between a $400 repair and a $10,000 replacement.",
      body: `<p>Most roof leaks don't announce themselves with a dramatic drip through the ceiling — by the time you see water inside, the damage has usually been building for months.</p>
<p>Look for granule buildup in gutters (a sign shingles are wearing thin), daylight visible through the attic roof deck, and dark streaking on ceiling drywall, which often shows up well before an active drip.</p>
<p>If you catch any of these early, a Roof Repair Cost Estimator can give you a realistic price range before you call a contractor.</p>`,
      reviewedBy: tom, authorId: marcus.id, embeddedCalculator: "roof-repair-estimator", minRead: 5,
    },
    {
      vertical: roofing, slug: "guide-hail-season-prep", title: "Hail Season Roof Prep Checklist",
      dek: "What to check before storm season, and what your insurance will actually want documented.",
      body: `<p>Hail damage claims are won or lost on documentation. Before hail season starts, photograph your roof from ground level at all four sides, and if safe, from the roofline.</p>
<p>After a storm, look for circular impact marks on shingles, dented gutters and vents, and cracked or missing granules — all signs an adjuster will look for too.</p>`,
      reviewedBy: tom, authorId: marcus.id, minRead: 4,
    },
    {
      vertical: roofing, slug: "guide-open-vs-closed-cell", title: "Open- vs. Closed-Cell: Why It Matters for Removal Cost",
      dek: "The foam type on your roof deck changes both the removal method and the price.",
      body: `<p>Closed-cell spray foam is denser and adheres more aggressively to roof decking, which generally makes it more labor-intensive — and more expensive — to remove than open-cell foam.</p>
<p>If you're not sure which type you have, the Open- vs. Closed-Cell Foam Identifier quiz can tell you in under a minute using simple visual and touch tests.</p>`,
      reviewedBy: null, authorId: marcus.id, embeddedCalculator: "foam-type-identifier", minRead: 5,
    },
    {
      vertical: sprayFoam, slug: "guide-spray-foam-removal-cost-2026", title: "How Much Does Spray Foam Removal Cost in 2026? Real Numbers",
      dek: "Full removal cost breakdown by area, foam type, and whether mold remediation is involved.",
      body: `<p>Spray foam removal costs vary more than most home-services line items, largely because labor — not materials — dominates the price. Expect a range roughly between $1,100 and $9,700 depending on area and foam type.</p>
<p>Closed-cell foam typically costs 20–35% more to remove than open-cell, due to how aggressively it bonds to the substrate.</p>
<p>If mold turns up during inspection, remediation is almost always priced as a separate add-on — see the Mold Remediation Cost Add-On calculator for that piece specifically.</p>`,
      reviewedBy: null, authorId: marcus.id, embeddedCalculator: "spray-foam-removal-calculator", minRead: 8,
    },
    {
      vertical: sprayFoam, slug: "diy-vs-professional-spray-foam-removal", title: "DIY vs. Professional Spray Foam Removal: What's Actually Safe",
      dek: "Where the DIY line actually is — and where it isn't.",
      body: `<p>Small, surface-accessible sections of open-cell foam are sometimes within reach of an ambitious DIYer with the right PPE. Closed-cell foam, foam in confined attic spaces, and any job involving suspected mold should not be a DIY project.</p>
<p>Spray foam dust and off-gassing during removal can pose real respiratory risks without proper respirators and ventilation — this is one of the areas where professional removal isn't just about quality, it's about safety.</p>`,
      reviewedBy: null, authorId: marcus.id, minRead: 6,
    },
    {
      vertical: solar, slug: "guide-is-solar-worth-it", title: "Is Solar Worth It Without the Federal Tax Credit?",
      dek: "The math changed in 2026 — here's what still holds up.",
      body: `<p>With the federal 25D residential credit phased out, the payback math for solar shifted meaningfully, but it didn't collapse. Cash purchases still typically break even within 9–12 years depending on your local electricity rates and net-metering policy.</p>
<p>What changed most is the loan and lease math — without the credit reducing the amount financed, monthly payments and total interest paid both increase relative to pre-2026 offers.</p>
<p>Use the Buy vs. Loan vs. Lease/PPA Comparison to see the three paths side by side for your own numbers.</p>`,
      reviewedBy: null, authorId: marcus.id, minRead: 6,
    },
    {
      vertical: solar, slug: "guide-federal-solar-credit-changes", title: "What the End of the 25D Federal Solar Credit Means for Homeowners",
      dek: "A plain-English summary of the policy change and what to check locally instead.",
      body: `<p>The 25D residential clean energy credit previously let homeowners deduct a percentage of solar installation costs from federal taxes. With that credit phased out, state and utility-level incentives now matter more than ever for the math to work.</p>
<p>Check the State Incentive & Net-Metering Checker above for what's currently available where you live.</p>`,
      reviewedBy: null, authorId: marcus.id, embeddedCalculator: "solar-incentive-checker", minRead: 5,
    },
  ];

  for (const g of guideDefs) {
    await db.insert(guides).values({
      verticalId: g.vertical.id, slug: g.slug, title: g.title, dek: g.dek, body: g.body,
      authorId: g.authorId, reviewedById: g.reviewedBy?.id ?? null,
      embeddedCalculatorId: g.embeddedCalculator ? insertedCalcs[g.embeddedCalculator]?.id : null,
      minRead: g.minRead, status: "published", publishedAt: new Date(),
      metaTitle: `${g.title} — Ridgeline`, metaDescription: g.dek,
    });
  }

  // ===== PROVIDERS (generic, reused across ranking-type comparison pages & cities) =====
  const providerDefs = [
    { name: "Summit Roofing Co.", description: "Full-service residential roofing, 20+ years regional experience.", specialtyTags: ["roofing", "storm-damage"], rating: 4.8, reviewCount: 412, responseTimeNote: "Responds within 2 hours" },
    { name: "Lonestar Solar", description: "Residential solar design and installation.", specialtyTags: ["solar"], rating: 4.7, reviewCount: 298, responseTimeNote: "Responds same day" },
    { name: "ClearSpan Insulation & Removal", description: "Spray foam removal and re-insulation specialists.", specialtyTags: ["spray-foam-removal"], rating: 4.9, reviewCount: 156, responseTimeNote: "Responds within 4 hours" },
    { name: "Ironclad Roofing", description: "Metal roofing specialists with a 25-year workmanship warranty.", specialtyTags: ["roofing", "metal"], rating: 4.6, reviewCount: 203, responseTimeNote: "Responds within a day" },
    { name: "Brightline Solar", description: "Solar + battery installer, in-house financing.", specialtyTags: ["solar", "battery"], rating: 4.5, reviewCount: 187, responseTimeNote: "Responds within 3 hours" },
  ];
  const insertedProviders = await db.insert(providers).values(providerDefs).returning();

  // ===== COMPARISON PAGES =====
  const comparisonDefs = [
    {
      vertical: roofing, slug: "metal-vs-asphalt-vs-tile", title: "Metal vs. Asphalt vs. Tile Roofing: The Full 2026 Comparison",
      introCopy: "The three most common roofing materials, compared on cost, lifespan and maintenance.", type: "option_compare" as const,
      options: [
        { name: "Asphalt shingles", verdictCopy: "Lowest upfront cost, shortest lifespan — the default choice for a reason.", specRows: [{ label: "Cost per sq ft", value: "$4.50–$7" }, { label: "Lifespan", value: "18–25 years" }, { label: "Maintenance", value: "Low" }] },
        { name: "Metal", verdictCopy: "Higher upfront cost, but the best cost-per-year of the three in most climates.", specRows: [{ label: "Cost per sq ft", value: "$8–$14" }, { label: "Lifespan", value: "40–70 years" }, { label: "Maintenance", value: "Very low" }] },
        { name: "Tile", verdictCopy: "Longest lifespan, best fire resistance, but structural weight requires reinforcement.", specRows: [{ label: "Cost per sq ft", value: "$10–$18" }, { label: "Lifespan", value: "50+ years" }, { label: "Maintenance", value: "Low, periodic re-sealing" }] },
      ],
    },
    {
      vertical: solar, slug: "solar-buy-loan-lease", title: "Buy vs. Loan vs. Lease/PPA Comparison",
      introCopy: "Same system, three very different 25-year outcomes.", type: "option_compare" as const,
      options: [
        { name: "Cash purchase", verdictCopy: "You own the system and every incentive outright — highest long-term return if you have the capital.", specRows: [{ label: "Upfront cost", value: "$23,400" }, { label: "Monthly payment", value: "$0/mo" }, { label: "25-yr net savings", value: "$31,200" }] },
        { name: "Solar loan", verdictCopy: "You still own the system and keep the incentives — interest reduces total savings versus cash.", specRows: [{ label: "Upfront cost", value: "$0 down" }, { label: "Monthly payment", value: "$198/mo" }, { label: "25-yr net savings", value: "$24,800" }] },
        { name: "Lease / PPA", verdictCopy: "The installer owns the system and claims the incentives — lowest savings, zero maintenance responsibility.", specRows: [{ label: "Upfront cost", value: "$0 down" }, { label: "Monthly payment", value: "$162/mo" }, { label: "25-yr net savings", value: "$9,100" }] },
      ],
    },
    {
      vertical: roofing, slug: "best-gutter-guard-brands", title: "Best Gutter Guard Brands, Tested and Compared", introCopy: "Product comparison across the leading gutter guard systems.", type: "option_compare" as const,
      options: [
        { name: "LeafBlock Pro", verdictCopy: "Best for heavy pine/oak debris.", specRows: [{ label: "Material", value: "Stainless mesh" }, { label: "Warranty", value: "25 yr" }] },
        { name: "MicroMesh Elite", verdictCopy: "Finest mesh, best for shingle grit.", specRows: [{ label: "Material", value: "Micro-mesh aluminum" }, { label: "Warranty", value: "Lifetime" }] },
      ],
    },
    {
      vertical: sprayFoam, slug: "best-reinsulation-options", title: "Best Re-Insulation Options After Foam Removal", introCopy: "Materials compared for what goes back in after removal.", type: "option_compare" as const,
      options: [
        { name: "Fiberglass batt", verdictCopy: "Cheapest, DIY-friendly, lower R-value per inch.", specRows: [{ label: "R-value/inch", value: "~3.1" }] },
        { name: "Blown cellulose", verdictCopy: "Good middle ground, better air-seal than batt.", specRows: [{ label: "R-value/inch", value: "~3.5" }] },
      ],
    },
    {
      vertical: solar, slug: "best-solar-battery-systems", title: "Best Solar Battery/Backup Systems Compared", introCopy: "Product comparison across leading residential battery systems.", type: "option_compare" as const,
      options: [
        { name: "PowerWall-class LFP", verdictCopy: "Long cycle life, strong warranty support.", specRows: [{ label: "Capacity", value: "13.5 kWh" }] },
        { name: "Modular NMC system", verdictCopy: "Expandable capacity, slightly shorter cycle life.", specRows: [{ label: "Capacity", value: "10 kWh (expandable)" }] },
      ],
    },
    {
      vertical: roofing, slug: "best-roofing-financing-options", title: "Best Roofing Financing Options in 2026", introCopy: "Financing options compared.", type: "option_compare" as const,
      options: [
        { name: "Home equity loan", verdictCopy: "Lowest rates if you have equity to tap.", specRows: [{ label: "Typical APR", value: "7–9%" }] },
        { name: "Contractor in-house financing", verdictCopy: "Fastest approval, often higher rates.", specRows: [{ label: "Typical APR", value: "9.9–15%" }] },
      ],
    },
    {
      vertical: solar, slug: "best-solar-financing-options", title: "Best Solar Financing & Loan Options", introCopy: "Solar-specific financing options compared.", type: "option_compare" as const,
      options: [
        { name: "Solar-specific loan", verdictCopy: "Purpose-built terms, often dealer-fee-inclusive.", specRows: [{ label: "Typical APR", value: "5.9–8.9%" }] },
        { name: "HELOC", verdictCopy: "Lower rate if you have equity, variable rate risk.", specRows: [{ label: "Typical APR", value: "7–9%" }] },
      ],
    },
    {
      vertical: roofing, slug: "best-roofing-companies", title: "7 Best Roofing Companies Near You", introCopy: "State-templated provider directory.", type: "provider_ranking" as const, providers: [insertedProviders[0], insertedProviders[3]],
    },
    {
      vertical: solar, slug: "best-solar-companies-by-state", title: "Best Solar Companies by State", introCopy: "State-templated provider directory.", type: "provider_ranking" as const, providers: [insertedProviders[1], insertedProviders[4]],
    },
    {
      vertical: roofing, slug: "best-metal-roofing-installers", title: "Best Metal Roofing Installers by Region", introCopy: "Region-templated provider directory.", type: "provider_ranking" as const, providers: [insertedProviders[3]],
    },
    {
      vertical: sprayFoam, slug: "best-spray-foam-removal-companies", title: "Best Spray Foam Removal Companies Near You", introCopy: "State-templated provider directory.", type: "provider_ranking" as const, providers: [insertedProviders[2]],
    },
  ];

  for (const c of comparisonDefs) {
    const [row] = await db.insert(comparisonPages).values({
      verticalId: c.vertical.id, slug: c.slug, title: c.title, introCopy: c.introCopy, type: c.type,
      status: "published", metaTitle: `${c.title} — Ridgeline`, metaDescription: c.introCopy,
    }).returning();
    if (c.type === "option_compare" && c.options) {
      await db.insert(comparisonOptions).values(c.options.map((o, i) => ({ ...o, comparisonPageId: row.id, sortOrder: i })));
    }
  }

  // ===== CITIES (state → metro → city hierarchy) =====
  const [texas] = await db.insert(cities).values([
    { name: "Texas", state: "Texas", slug: "texas", stateParentSlug: null, status: "published", atAGlanceStats: [{ label: "Avg. roof replacement", value: "$9,800–$13,200" }, { label: "Avg. solar payback", value: "9.8 years" }], localEditorialCopy: "Texas has no statewide solar tax credit, and roofing costs vary widely between metro and rural labor markets.", metaTitle: "Roofing & Solar Costs in Texas — Ridgeline" },
  ]).returning();
  const [houston] = await db.insert(cities).values([
    { name: "Houston", state: "Texas", slug: "houston-tx", stateParentSlug: "texas", status: "published", atAGlanceStats: [{ label: "Avg. solar system cost", value: "$21,800" }, { label: "Avg. payback", value: "10.2 years" }], localEditorialCopy: "Houston's humid climate and hail exposure both factor into higher-than-average roofing material recommendations.", metaTitle: "Solar & Roofing Costs in Houston, TX — Ridgeline" },
  ]).returning();
  await db.insert(cities).values([
    { name: "Houston Metro", state: "Texas", slug: "houston-metro", stateParentSlug: "houston-tx", status: "published", atAGlanceStats: [{ label: "Metro-wide avg. solar cost", value: "$22,400" }], localEditorialCopy: "Costs across the greater Houston metro track closely with the city proper, with slightly lower labor costs in outlying suburbs.", metaTitle: "Solar Costs in the Houston Metro — Ridgeline" },
    { name: "Austin", state: "Texas", slug: "austin-tx", stateParentSlug: "texas", status: "published", atAGlanceStats: [{ label: "Avg. roof replacement", value: "$10,600–$14,100" }, { label: "Avg. repair cost", value: "$450–$1,050" }], localEditorialCopy: "Austin's Hill Country terrain and frequent hail events push both roofing material recommendations and average costs above the Texas state average.", metaTitle: "Roofing Costs in Austin, TX — Ridgeline" },
  ]);

  await db.insert(cityProviderRankings).values([
    { cityId: houston.id, providerId: insertedProviders[1].id, rankPosition: 1, badgeLabel: "Top rated" },
    { cityId: houston.id, providerId: insertedProviders[4].id, rankPosition: 2, badgeLabel: null },
    { cityId: texas.id, providerId: insertedProviders[0].id, rankPosition: 1, badgeLabel: "Most reviewed" },
  ]);

  // ===== FAQs (attach a few to guides) =====
  const newRoofGuide = await db.query.guides.findFirst({ where: (g, { eq }) => eq(g.slug, "guide-new-roof-cost-2026") });
  if (newRoofGuide) {
    await db.insert(faqItems).values([
      { ownerType: "guide", ownerId: newRoofGuide.id, question: "How long does a roof replacement take?", answer: "Most residential replacements take 1–3 days for asphalt, longer for metal or tile due to specialized installation.", sortOrder: 0 },
      { ownerType: "guide", ownerId: newRoofGuide.id, question: "Do I need a permit to replace my roof?", answer: "In most U.S. jurisdictions, yes — your contractor typically handles this, but it's worth confirming before work starts.", sortOrder: 1 },
    ]);
  }

  // ===== LEGAL PAGES =====
  await db.insert(legalPages).values([
    { slug: "privacy-policy", title: "Privacy Policy", body: "<p>Ridgeline collects only the information necessary to operate our calculators and respond to inquiries submitted through our contact form. We do not sell personal information. Calculator inputs are processed to generate your estimate and are not tied to your identity unless you separately submit a lead form.</p><p>You may request access to, correction of, or deletion of your personal data by contacting us through the Contact page.</p>" },
    { slug: "terms-of-use", title: "Terms of Use", body: "<p>Ridgeline's cost guides and calculators are provided for informational purposes only and do not constitute a quote, contract, or professional advice. Actual costs vary by contractor, region, and project specifics.</p><p>By using this site you agree not to misuse our tools, scrape content without permission, or misrepresent calculator outputs as binding quotes.</p>" },
    { slug: "affiliate-disclosure", title: "Affiliate Disclosure", body: "<p>Ridgeline may earn a commission when you request quotes or purchase products through links on this site. This never affects the cost estimates, rankings, or editorial opinions we publish — our calculators and comparisons are built independently of any affiliate relationship.</p>" },
    { slug: "editorial-policy", title: "Editorial Policy", body: "<p>Ridgeline's cost research is conducted by our editorial team and reviewed by licensed contractors in the relevant trade before publication. Our editorial team does not accept payment for favorable coverage, and advertising has no influence over our cost benchmarks or rankings.</p>" },
    { slug: "about", title: "About Ridgeline", body: "<p>We built the calculator we wished existed before we called a contractor. Ridgeline exists to give homeowners a real cost range before the sales conversation starts — not after.</p>" },
  ]);

  // ===== NAV & FOOTER =====
  await db.insert(navItems).values([
    { label: "Roofing", linkTarget: "/pillar/roofing", sortOrder: 0 },
    { label: "Spray Foam Removal", linkTarget: "/pillar/spray-foam-removal", sortOrder: 1 },
    { label: "Solar", linkTarget: "/pillar/solar", sortOrder: 2 },
    { label: "Tools & Calculators", linkTarget: "/calculators", sortOrder: 3 },
    { label: "Guides", linkTarget: "/guides", sortOrder: 4 },
  ]);
  await db.insert(footerItems).values([
    { label: "About", linkTarget: "/about", groupLabel: "Company", sortOrder: 0 },
    { label: "Contact", linkTarget: "/contact", groupLabel: "Company", sortOrder: 1 },
    { label: "Contributors", linkTarget: "/team", groupLabel: "Company", sortOrder: 2 },
    { label: "Privacy Policy", linkTarget: "/privacy-policy", groupLabel: "Legal", sortOrder: 0 },
    { label: "Terms of Use", linkTarget: "/terms-of-use", groupLabel: "Legal", sortOrder: 1 },
    { label: "Affiliate Disclosure", linkTarget: "/affiliate-disclosure", groupLabel: "Legal", sortOrder: 2 },
    { label: "Editorial Policy", linkTarget: "/editorial-policy", groupLabel: "Legal", sortOrder: 3 },
    { label: "Roofing", linkTarget: "/pillar/roofing", groupLabel: "Verticals", sortOrder: 0 },
    { label: "Solar", linkTarget: "/pillar/solar", groupLabel: "Verticals", sortOrder: 1 },
    { label: "Spray Foam Removal", linkTarget: "/pillar/spray-foam-removal", groupLabel: "Verticals", sortOrder: 2 },
  ]);

  // ===== AD SLOTS =====
  await db.insert(adSlots).values([
    { placementKey: "post_scroll", enabled: true },
    { placementKey: "in_feed", enabled: true },
    { placementKey: "sidebar_rail", enabled: true },
    { placementKey: "mobile_sticky", enabled: true },
  ]);

  // ===== SITE SETTINGS =====
  await db.insert(siteSettings).values([
    { key: "site_name", value: "Ridgeline" },
    { key: "default_meta_title", value: "Ridgeline — Roofing, Solar & Spray Foam Removal Cost Guides" },
    { key: "default_meta_description", value: "Free calculators and editorial cost guides for roofing, solar and spray-foam removal." },
    { key: "support_email", value: "hello@ridgeline.co" },
  ]);

  console.log("Seed complete.");
  console.log("Admin login credentials (all use the same dev password):");
  console.log("  Password: ridgeline-dev-2026");
  console.log(`  ${adminUser.email} (admin)`);
  console.log(`  ${editorUser.email} (editor)`);
  console.log(`  ${writerUser.email} (writer)`);
  console.log(`  ${seoUser.email} (seo)`);
  console.log(`  ${reviewerUser.email} (reviewer)`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
