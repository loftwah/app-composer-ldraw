import { rect, text, line } from "./primitives.mjs";

/**
 * Pure diagram data for LDraw's built-in library and starting examples.
 *
 * Nothing here imports Excalidraw, measures text or touches the DOM, so the
 * exact blocks can be inspected in Node before the editor converts them.
 * Every library item is self-contained: card fills stay light so the same
 * block remains readable on a dark or light canvas.
 */

import {
  architectureBlock,
  architectureModels,
} from "./architecture.mjs";
import { compositionSpecs } from "./compositions.mjs";
import { composerMapDate, composerMapSource, composerMaps, composerPageDecisionId } from "./composer-maps.mjs";

export const INK = "#1D2330";
export const MUTED = "#6B645C";
export const PAPER = "#F4F0E8";
export const LINE = "#D6D3D1";
export const ORANGE = "#FC5B05";
export const ORANGE_TINT = "#FFE8D9";
export const BLUE = "#1E40AF";
export const BLUE_TINT = "#DBEAFE";
export const VIOLET = "#6D28D9";
export const VIOLET_TINT = "#EDE9FE";
export const GREEN = "#047857";
export const GREEN_TINT = "#D1FAE5";
export const LIME = "#4D7C0F";
export const LIME_TINT = "#ECFCCB";

export const collections = [
  {
    id: "workflows",
    label: "Workflow starters",
    description: "Editable starting points for planning, delivery and review.",
  },
  {
    id: "portfolio-workflows",
    label: "Portfolio workflows",
    description: "Editable flows for the projects we ship, playtest and maintain.",
  },
  {
    id: "apps",
    label: "Apps",
    description: "Editable cards for the maintained portfolio apps.",
  },
  {
    id: "composer",
    label: "App Composer",
    description: "The owner journey, review boundary and delivery path.",
  },
  {
    id: "infrastructure",
    label: "Infrastructure",
    description: "Cloudflare runtime, storage and trust boundaries.",
  },
  {
    id: "games",
    label: "Games",
    description: "Loops, progression and player-facing building blocks.",
  },
  {
    id: "music",
    label: "Music / FM",
    description: "Production, release and listener journeys.",
  },
  {
    id: "general",
    label: "General",
    description: "Wireframes, comparisons and launch checks.",
  },
  {
    id: "architecture",
    label: "Architecture",
    description:
      "Source-verified project system models, editable as native diagrams.",
  },
];

export const apps = [
  {
    key: "composer",
    title: "App Composer",
    subtitle: "Describe · build · deploy · own",
    accent: ORANGE,
    tint: ORANGE_TINT,
  },
  {
    key: "ldraw",
    title: "LDraw",
    subtitle: "Editable diagrams, local-first",
    accent: ORANGE,
    tint: ORANGE_TINT,
  },
  {
    key: "paperwork",
    title: "Paperwork",
    subtitle: "Fill, sign and print PDFs",
    accent: "#C74400",
    tint: "#FFE8D9",
  },
  {
    key: "linkarooie",
    title: "Linkarooie",
    subtitle: "One link for every project",
    accent: LIME,
    tint: LIME_TINT,
  },
  {
    key: "guestbook",
    title: "Guestbook",
    subtitle: "Visitor notes, owner review",
    accent: BLUE,
    tint: BLUE_TINT,
  },
  {
    key: "showcase",
    title: "Showcase",
    subtitle: "A gallery of real apps",
    accent: VIOLET,
    tint: VIOLET_TINT,
  },
  {
    key: "linkcheck",
    title: "Link Check",
    subtitle: "Open Graph and SEO checks",
    accent: GREEN,
    tint: GREEN_TINT,
  },
  {
    key: "launchkit",
    title: "Launch Kit",
    subtitle: "Icons, PWA and share art",
    accent: "#9A3412",
    tint: "#FFEDD5",
  },
  {
    key: "woodhouse",
    title: "Woodhouse",
    subtitle: "The evidence-led observatory",
    accent: LIME,
    tint: LIME_TINT,
  },
  {
    key: "protocol11",
    title: "Protocol 11",
    subtitle: "Cards, bots and a late table",
    accent: "#B91C1C",
    tint: "#FEE2E2",
  },
  {
    key: "bubbles",
    title: "Bubbles",
    subtitle: "Coin-Op bubbles, one more round",
    accent: "#2563EB",
    tint: "#DBEAFE",
  },
  {
    key: "shoalshot",
    title: "SHOALSHOT",
    subtitle: "Read the tide, place the shot",
    accent: "#B45309",
    tint: "#FEF3C7",
  },
  {
    key: "fighter",
    title: "LOFTWAH FIGHTER",
    subtitle: "Charge strips and squad battles",
    accent: "#4338CA",
    tint: "#E0E7FF",
  },
  {
    key: "loftwahfm",
    title: "LoftwahFM",
    subtitle: "Music, radio, original shows",
    accent: "#DB2777",
    tint: "#FCE7F3",
  },
  {
    key: "assethunter",
    title: "Asset Hunter",
    subtitle: "Rights-aware visual research",
    accent: "#EA580C",
    tint: "#FFEDD5",
  },
  {
    key: "max",
    title: "MAX",
    subtitle: "A companion for your walker",
    accent: "#111827",
    tint: "#E5E7EB",
  },
  {
    key: "pirates",
    title: "Pirates",
    subtitle: "Source-first reconstruction",
    accent: "#7C2D12",
    tint: "#FFEDD5",
  },
];

/**
 * Honest brand state. A colour in `apps` is starting diagram data, not an
 * approved identity: only App Composer's flat orange mark, LDraw's typographic
 * wordmark and Linkarooie's documented lime family have supporting notes in
 * docs/asset-provenance.md. Everything else stays visibly unresolved so an
 * agent cannot invent a rebrand.
 */
export const brandStatus = {
  composer: {
    status: "approved-identity",
    note: "Canonical App Composer orange #FC5B05 and flat merging-block mark, per docs/asset-provenance.md.",
  },
  ldraw: {
    status: "typographic",
    note: "Typographic wordmark only; this app reuses Composer orange as a UI accent, not as a new logo.",
  },
  linkarooie: {
    status: "documented-palette",
    note: "Documented Linkarooie lime family; a full identity asset package is not included in this repository.",
  },
  paperwork: {
    status: "starting-data",
    note: "Diagram starting colour only. Not an approved Paperwork brand package.",
  },
  guestbook: {
    status: "starting-data",
    note: "Diagram starting colour only. Not an approved Guestbook brand package.",
  },
  showcase: {
    status: "starting-data",
    note: "Diagram starting colour only. Not an approved Showcase brand package.",
  },
  linkcheck: {
    status: "starting-data",
    note: "Diagram starting colour only. Not an approved Link Check brand package.",
  },
  launchkit: {
    status: "sample-only",
    note: "Launch Kit has no approved brand mark. The Night Signal artwork is a clearly labelled fictional sample.",
  },
  woodhouse: {
    status: "documented",
    note: "Authored Woodhouse signature, dossier and favicon assets are documented; no separate owner approval of a logo package is recorded.",
  },
  protocol11: {
    status: "current",
    note: "Current authored table mark and registered artpack assets. MP subjective art acceptance of the OG card remains unclaimed.",
  },
  bubbles: {
    status: "approved",
    note: "Owner-approved Coin-Op icon family and Fizz mascot roster. Fizz is presentation-only, never a gameplay bubble.",
  },
  shoalshot: {
    status: "qualified",
    note: "MP-commissioned AI-generated replacement identity. No repository licence is recorded.",
  },
  fighter: {
    status: "current",
    note: "Current authored charge-strip identity and active generated promotional art. Active is not documented owner acceptance.",
  },
  loftwahfm: {
    status: "approved",
    note: "MP-confirmed original wordmark and brand-burst composition. No repository licence is recorded.",
  },
  assethunter: {
    status: "documented",
    note: "Generated one-source-of-truth aperture mark verified by brand checks; MIT. No owner taste approval claimed.",
  },
  max: {
    status: "current",
    note: "Current MAX raster mark and public site artwork. No prompt/model provenance file or owner taste approval was found.",
  },
  pirates: {
    status: "reference-only",
    note: "The reconstruction depends on third-party source art. No Pirates artwork is bundled; use the architecture diagram only.",
  },
};

/** Named identities with no cleared artwork or approved palette in this repository. */
export const unresolvedBrandIdentities = ["Pirates"];

/** Which project topic is a brand, and which is only diagram colour. */
export const projectBrand = {
  composer: brandStatus.composer,
  infrastructure: {
    status: "diagram-topic",
    note: "Infrastructure palette describes a diagram topic. It is not a separate approved identity.",
  },
  game: {
    status: "diagram-topic",
    note: "Game design palette describes a diagram topic. It is not a separate approved identity.",
  },
  music: {
    status: "diagram-topic",
    note: "Music / FM palette describes a diagram topic. It is not a separate approved identity.",
  },
  general: {
    status: "neutral",
    note: "Neutral wireframe palette with no brand claim.",
  },
};

/** @type {typeof rect} */
const rectangle = (id, x, y, width, height, options) =>
  rect(id, x, y, width, height, { strokeWidth: 2, ...options });

// Workflow arrows take signed deltas. Presentation arrows take endpoints.
/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {Parameters<typeof line>[5]} [options]
 */
function arrow(id, x, y, width, height, options = {}) {
  return {
    id,
    type: "arrow",
    x,
    y,
    width: Math.abs(width),
    height: Math.abs(height),
    points: [
      [0, 0],
      [width, height],
    ],
    strokeColor: options.stroke ?? ORANGE,
    strokeWidth: options.strokeWidth ?? 2,
    strokeStyle: "solid",
    roughness: 0,
    endArrowhead: "arrow",
    startArrowhead: null,
    opacity: 100,
  };
}

/**
 * @typedef {{width?: number, height?: number, accent?: string, tint?: string, strokeWidth?: number, size?: number, labelColor?: string}} ChipOptions
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {string} label
 * @param {ChipOptions} [options]
 */
function chip(id, x, y, label, options = {}) {
  const width = options.width ?? 150;
  const height = options.height ?? 54;
  return [
    {
      ...rectangle(id, x, y, width, height, {
        stroke: options.accent ?? ORANGE,
        fill: options.tint ?? ORANGE_TINT,
        strokeWidth: options.strokeWidth ?? 2,
      }),
      label: {
        text: label,
        fontSize: options.size ?? 15,
        fontFamily: 5,
        strokeColor: options.labelColor ?? INK,
      },
    },
  ];
}

/**
 * @typedef {ReturnType<typeof arrow> & {start?: {id: string}, end?: {id: string}}} FlowArrow
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {string[]} labels
 * @param {ChipOptions & {gap?: number}} [options]
 */
function flow(id, x, y, labels, options = {}) {
  const width = options.width ?? 150;
  const height = options.height ?? 54;
  const gap = options.gap ?? 34;
  /** @type {(ReturnType<typeof chip>[number] | FlowArrow)[]} */
  const elements = [];
  labels.forEach((label, index) => {
    elements.push(
      ...chip(`${id}-${index + 1}`, x + index * (width + gap), y, label, {
        ...options,
        width,
        height,
      }),
    );
    if (index < labels.length - 1) {
      /** @type {FlowArrow} */
      const connector = arrow(
        `${id}-arrow-${index + 1}`,
        x + index * (width + gap) + width,
        y + height / 2,
        gap,
        0,
        { stroke: options.accent ?? ORANGE },
      );
      connector.start = { id: `${id}-${index + 1}` };
      connector.end = { id: `${id}-${index + 2}` };
      elements.push(connector);
    }
  });
  return elements;
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {Pick<typeof apps[number], "title" | "subtitle" | "accent" | "tint">} app
 * @param {{width?: number, height?: number, titleSize?: number}} [options]
 */
export function appCard(id, x, y, app, options = {}) {
  const width = options.width ?? 240;
  const height = options.height ?? 124;
  return [
    rectangle(id, x, y, width, height, {
      stroke: app.accent,
      fill: app.tint,
    }),
    rectangle(`${id}-bar`, x + 9, y + 12, 5, height - 24, {
      stroke: app.accent,
      fill: app.accent,
      strokeWidth: 1,
      roundness: false,
    }),
    text(`${id}-title`, x + 24, y + 20, app.title, {
      size: options.titleSize ?? 22,
      color: INK,
    }),
    text(`${id}-subtitle`, x + 24, y + 58, app.subtitle, {
      size: 12,
      color: MUTED,
    }),
    text(`${id}-tag`, x + 24, y + height - 28, "PORTFOLIO APP", {
      size: 9,
      color: app.accent,
    }),
  ];
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {{width?: number, height?: number, accent?: string, url?: string, rows?: number[], title?: string, labelColor?: string}} [options]
 */
function browserFrame(id, x, y, options = {}) {
  const width = options.width ?? 360;
  const height = options.height ?? 210;
  const accent = options.accent ?? ORANGE;
  const elements = [
    rectangle(id, x, y, width, height, { stroke: INK, fill: PAPER }),
    rectangle(`${id}-chrome`, x + 1, y + 1, width - 2, 32, {
      stroke: LINE,
      fill: "#E7E5E4",
      strokeWidth: 1,
      roundness: { type: 3 },
    }),
    rectangle(`${id}-url`, x + 54, y + 9, width - 70, 16, {
      stroke: LINE,
      fill: "#FFFFFF",
      strokeWidth: 1,
    }),
    text(`${id}-url-text`, x + 64, y + 10, options.url ?? "app.example", {
      size: 10,
      color: MUTED,
    }),
  ];
  [0, 1, 2].forEach((index) =>
    elements.push(
      rectangle(`${id}-dot-${index}`, x + 16 + index * 12, y + 14, 6, 6, {
        stroke: index === 0 ? accent : MUTED,
        fill: index === 0 ? accent : MUTED,
        strokeWidth: 1,
        roundness: false,
      }),
    ),
  );
  const rows = options.rows ?? [0.82, 0.64, 0.72, 0.46];
  rows.forEach((fraction, index) =>
    elements.push(
      rectangle(
        `${id}-row-${index}`,
        x + 22,
        y + 56 + index * 28,
        (width - 44) * fraction,
        9,
        {
          stroke: LINE,
          fill: index === 0 ? accent : "#E7E5E4",
          strokeWidth: 1,
          roundness: { type: 3 },
        },
      ),
    ),
  );
  if (options.title)
    elements.push(
      text(`${id}-label`, x, y - 30, options.title, {
        size: 16,
        color: options.labelColor ?? INK,
      }),
    );
  return elements;
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {{accent?: string}} [options]
 */
function phoneFrame(id, x, y, options = {}) {
  const accent = options.accent ?? ORANGE;
  return [
    rectangle(id, x, y, 150, 300, { stroke: INK, fill: PAPER }),
    rectangle(`${id}-screen`, x + 8, y + 28, 134, 264, {
      stroke: LINE,
      fill: "#FFFFFF",
      strokeWidth: 1,
      roundness: false,
    }),
    rectangle(`${id}-notch`, x + 52, y + 8, 46, 12, {
      stroke: INK,
      fill: INK,
      strokeWidth: 1,
    }),
    rectangle(`${id}-hero`, x + 20, y + 46, 110, 52, {
      stroke: accent,
      fill: accent,
      strokeWidth: 1,
    }),
    ...[0, 1, 2, 3].map((index) =>
      rectangle(
        `${id}-row-${index}`,
        x + 20,
        y + 116 + index * 26,
        index === 3 ? 62 : 110,
        9,
        {
          stroke: LINE,
          fill: "#E7E5E4",
          strokeWidth: 1,
        },
      ),
    ),
    rectangle(`${id}-cta`, x + 20, y + 232, 76, 28, {
      stroke: accent,
      fill: accent,
      strokeWidth: 1,
    }),
  ];
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {{accent?: string, rows?: string[], title?: string}} [options]
 */
function checklist(id, x, y, options = {}) {
  const accent = options.accent ?? ORANGE;
  const rows = options.rows ?? [
    "Real owner reviews the source",
    "Data and media restore proven",
    "Exact live source verified",
    "Rollback boundary written down",
    "Owner settings preserved",
  ];
  const elements = [
    rectangle(id, x, y, 300, 250, { stroke: accent, fill: PAPER }),
    text(`${id}-title`, x + 22, y + 18, options.title ?? "Launch checklist", {
      size: 20,
      color: INK,
    }),
  ];
  rows.forEach((row, index) => {
    const top = y + 62 + index * 34;
    elements.push(
      rectangle(`${id}-box-${index}`, x + 22, top + 1, 12, 12, {
        stroke: accent,
        fill: "transparent",
        strokeWidth: 2,
        roundness: false,
      }),
      text(`${id}-row-${index}`, x + 46, top - 2, row, {
        size: 12,
        color: MUTED,
      }),
    );
  });
  return elements;
}

/**
 * @param {string} id
 * @param {number} x
 * @param {number} y
 * @param {string} [accent]
 */
function storageStack(id, x, y, accent = BLUE) {
  const items = [
    ["D1", "Relational data"],
    ["R2", "Media and files"],
    ["KV", "Small shared state"],
    ["Queues", "Retryable work"],
  ];
  /** @type {(ReturnType<typeof rectangle> | ReturnType<typeof text>)[]} */
  const elements = [];
  items.forEach(([name, note], index) => {
    const top = y + index * 62;
    elements.push(
      rectangle(`${id}-${name}`, x, top, 190, 50, {
        stroke: accent,
        fill: BLUE_TINT,
      }),
      text(`${id}-${name}-title`, x + 16, top + 8, name, {
        size: 15,
        color: INK,
      }),
      text(`${id}-${name}-note`, x + 76, top + 10, note, {
        size: 10,
        color: MUTED,
      }),
    );
  });
  return elements;
}

const workflowStarters = [
  {
    id: "app-wiring",
    name: "App wiring map",
    description: "Architecture starter for a browser, app, service binding and owned data.",
    stages: ["Browser", "App boundary", "Service binding", "Owned data"],
    accent: BLUE,
    tint: BLUE_TINT,
  },
  {
    id: "release-verification",
    name: "Release verification",
    description: "Production checklist for an exact revision and a rollback point.",
    stages: ["Review revision", "Deploy", "Verify live flow", "Record evidence"],
    accent: GREEN,
    tint: GREEN_TINT,
  },
  {
    id: "incident-response",
    name: "Incident response",
    description: "Outage triage, mitigation, rollback and recovery.",
    stages: ["Confirm impact", "Choose mitigation", "Verify recovery", "Record timeline"],
    accent: ORANGE,
    tint: ORANGE_TINT,
  },
  {
    id: "player-journey",
    name: "Player journey",
    description: "Playtest a game loop, from first decision through the result and retry.",
    stages: ["Enter match", "Make a choice", "Read result", "Retry or exit"],
    accent: VIOLET,
    tint: VIOLET_TINT,
  },
  {
    id: "onboarding-journey",
    name: "First-run journey",
    description: "Product onboarding, first success and return path.",
    stages: ["Arrive", "Pick a task", "Finish first task", "Return later"],
    accent: BLUE,
    tint: BLUE_TINT,
  },
  {
    id: "publication-review",
    name: "Publication review",
    description: "Editorial and artwork handoff for provenance, approval and public checks.",
    stages: ["Draft", "Check sources", "Approve and publish", "Inspect public view"],
    accent: VIOLET,
    tint: VIOLET_TINT,
  },
  {
    id: "data-recovery",
    name: "Data recovery drill",
    description: "Save, restore and verify in an isolated environment.",
    stages: ["Export backup", "Restore in isolation", "Compare records", "Record gaps"],
    accent: BLUE,
    tint: BLUE_TINT,
  },
  {
    id: "agent-handoff",
    name: "Agent handoff",
    description: "Define the goal, authorized workspace, editable output and human review.",
    stages: ["Define scope", "Read sources", "Produce draft", "Review and resume"],
    accent: GREEN,
    tint: GREEN_TINT,
  },
];

const portfolioWorkflows = [
  {
    id: "composer-creator-hub",
    name: "App Composer Creator Hub",
    description: "Publish a moderated visitor contribution through Guestbook and Linkarooie.",
    stages: ["Send postcard", "Review privately", "Approve source", "Feature on profile"],
    note: "Check: hiding the source removes the contribution from both public views.",
    accent: ORANGE,
    tint: ORANGE_TINT,
  },
  {
    id: "composer-owner-handoff",
    name: "App Composer owner handoff",
    description: "Turn a stack specification into a release owned by the creator.",
    stages: ["Export stack spec", "Confirm targets", "Deploy provider", "Verify consumer"],
    note: "Record the exact deployed revision of each independent app.",
    accent: ORANGE,
    tint: ORANGE_TINT,
  },
  {
    id: "woodhouse-delivery",
    name: "Woodhouse delivery receipt",
    description: "Follow a verified release through the portfolio showcase.",
    stages: ["Record main SHA", "Verify live flow", "Post outcome", "Read back receipt"],
    note: "Record the source, Worker version and what the live check covered.",
    accent: LIME,
    tint: LIME_TINT,
  },
  {
    id: "protocol11-room",
    name: "Protocol 11 room journey",
    description: "Walk through a card match with an invitation and a readable result.",
    stages: ["Create or join", "Take a turn", "Read result", "Return to lobby"],
    note: "Playtest whether players can explain the result and find their next action.",
    accent: VIOLET,
    tint: VIOLET_TINT,
  },
  {
    id: "bubbles-quickstart",
    name: "Bubbles Quick Start",
    description: "Use an actual board to explain aim, match and the penalty.",
    stages: ["Read the board", "Aim the shot", "Make a match", "Check the penalty"],
    note: "Use real board captures. Keep presentation mascots outside gameplay.",
    accent: "#2563EB",
    tint: BLUE_TINT,
  },
  {
    id: "shoalshot-field-log",
    name: "Shoalshot field log",
    description: "Trace a local-first dive through the specimen and share card.",
    stages: ["Read conditions", "Place a shot", "Review specimen", "Share the card"],
    note: "Check the actual touch journey and the exported card on the target device.",
    accent: "#B45309",
    tint: "#FEF3C7",
  },
  {
    id: "fighter-mission",
    name: "Fighter mission playtest",
    description: "Walk through the charge strip, squad battle and mission progression.",
    stages: ["Choose squad", "Read charge strip", "Resolve battle", "Verify progress"],
    note: "Reopen the game and check the same save after the result.",
    accent: "#4338CA",
    tint: "#E0E7FF",
  },
  {
    id: "loftwahfm-radio",
    name: "LoftwahFM radio handoff",
    description: "Track a radio edition from catalogue through real listener playback.",
    stages: ["Prepare edition", "Publish media", "Verify player", "Check game radio"],
    note: "Record the actual playback device and the shared catalogue revision.",
    accent: "#BE185D",
    tint: "#FCE7F3",
  },
  {
    id: "paperwork-fill-print",
    name: "Paperwork fill and print",
    description: "Validate a fictional form through local PDF editing and print output.",
    stages: ["Open local PDF", "Fill real fields", "Export the file", "Reopen and print"],
    note: "Use a fictional fixture and inspect the saved widgets and rendered pages.",
    accent: "#9A3412",
    tint: "#FFEDD5",
  },
];

/**
 * @param {typeof workflowStarters[number] & {note?: string}} workflow
 * @param {string} collection
 */
function workflowBlock({ id, name, description, stages, accent, tint, note }, collection) {
  const key = `workflow-${id}`;
  return {
    id: key,
    name,
    description,
    collection,
    width: 744,
    height: note ? 142 : 102,
    elements: [
      text(`${key}-title`, 0, 0, name, { size: 24, color: accent }),
      ...flow(key, 0, 42, stages, {
        width: 168,
        gap: 24,
        height: 60,
        accent,
        tint,
      }),
      ...(note ? [text(`${key}-note`, 0, 116, note, { size: 15, color: MUTED })] : []),
    ],
  };
}

/**
 * @param {typeof composerMaps[number] & {reference?: string, intro?: string}} map
 */
function composerMapBlock({ id, name, description, groups, reference, intro }) {
  const width = 204;
  const gap = 34;
  return {
    id,
    name,
    description,
    collection: "composer",
    width: 1160,
    height: 550,
    elements: [
      text(`${id}-title`, 0, 0, name, { size: 32 }),
      text(
        `${id}-intro`,
        0,
        50,
        intro ?? "Arrows show the handoffs. Linked cards open supporting pages.",
        { size: 18, color: MUTED },
      ),
      ...groups.flatMap(
        ({ id: group, title, pages, handoffs }, row) => {
          const y = 96 + row * 108;
          const key = `${id}-${group}`;
          return [
            text(`${key}-heading`, 0, y, title, { size: 19 }),
            ...pages.map(([label, path], column) => {
              const [card] = chip(
                `${key}-${column}`,
                column * (width + gap),
                y + 30,
                label,
                {
                  width,
                  height: 58,
                  size: 17,
                  accent: BLUE,
                  tint: BLUE_TINT,
                },
              );
              return path
                ? { ...card, link: new URL(path, "https://composer.loftwah.com").href }
                : card;
            }),
            ...handoffs.map(([from, to]) => ({
              ...arrow(
                `${key}-${from}-to-${to}`,
                from * (width + gap) + width,
                y + 59,
                gap,
                0,
                { stroke: BLUE },
              ),
              start: { id: `${key}-${from}` },
              end: { id: `${key}-${to}` },
            })),
          ];
        },
      ),
      text(
        `${id}-source`,
        0,
        529,
        reference ?? `Composer reference · ${composerMapSource.slice(0, 7)} · ${composerMapDate}`,
        { size: 15, color: MUTED },
      ),
    ],
  };
}

function publicPageDecisionFlow() {
  const id = composerPageDecisionId;
  /** @type {[string, number, number, string][]} */
  const boxes = [
    ["task", 0, 158, "Name the visitor’s task"],
    ["question", 280, 158, "Same task and result?"],
    ["reuse", 610, 84, "Use the existing page"],
    ["link", 890, 84, "Link to it or improve it"],
    ["place", 610, 232, "Choose a parent page"],
    ["publish", 890, 232, "Give it one clear job"],
  ];
  /** @type {[string, string, number, number, number, number][]} */
  const connections = [
    ["task", "question", 226, 188, 54, 0],
    ["question", "reuse", 506, 188, 104, -74],
    ["question", "place", 506, 188, 104, 74],
    ["reuse", "link", 836, 114, 54, 0],
    ["place", "publish", 836, 262, 54, 0],
  ];
  return {
    id,
    name: "Does this need its own page?",
    description:
      "A public page review flowchart for spotting duplicate jobs and putting new pages under the right parent.",
    collection: "composer",
    width: 1120,
    height: 418,
    elements: [
      text(`${id}-title`, 0, 0, "Does this need its own page?", { size: 32 }),
      text(
        `${id}-intro`,
        0,
        50,
        "Before adding navigation, say what the visitor needs to do and what they leave with.",
        { size: 18, color: MUTED },
      ),
      ...boxes.flatMap(([key, x, y, label]) =>
        chip(`${id}-${key}`, x, y, label, {
          width: 226,
          height: 60,
          size: 17,
          accent: VIOLET,
          tint: VIOLET_TINT,
        }),
      ),
      ...connections.map(([from, to, x, y, dx, dy]) => ({
        ...arrow(`${id}-${from}-to-${to}`, x, y, dx, dy, { stroke: VIOLET }),
        start: { id: `${id}-${from}` },
        end: { id: `${id}-${to}` },
      })),
      text(`${id}-yes`, 541, 127, "Yes", { size: 17 }),
      text(`${id}-no`, 543, 245, "No", { size: 17 }),
      line(`${id}-rule`, 0, 323, 1116, 0),
      text(
        `${id}-examples`,
        0,
        344,
        "Prompts owns choosing and copying prompts. Docs can link to the relevant prompt.",
        { size: 18 },
      ),
      text(
        `${id}-contracts`,
        0,
        380,
        "App library owns browsing and opening apps. Catalogue can explain the contracts.",
        { size: 18 },
      ),
    ],
  };
}

/** Library items, grouped by the collection ids above. */
export const librarySpecs = [
  ...workflowStarters.map((starter) => workflowBlock(starter, "workflows")),
  ...portfolioWorkflows.map((starter) => workflowBlock(starter, "portfolio-workflows")),
  ...composerMaps.map(composerMapBlock),
  publicPageDecisionFlow(),
  ...apps.map((app) => ({
    id: `apps-${app.key}`,
    name: app.title,
    description: app.subtitle,
    collection: "apps",
    width: 240,
    height: 124,
    elements: appCard(`apps-${app.key}`, 0, 0, app),
  })),
  {
    id: "composer-pipeline",
    name: "Composer pipeline",
    description: "Brief → setup → init → agent → deploy",
    collection: "composer",
    width: 930,
    height: 84,
    elements: [
      ...flow(
        "composer-pipeline",
        0,
        10,
        ["Brief", "Setup", "Init", "Agent", "Deploy"],
        { width: 150, gap: 30 },
      ),
      text(
        "composer-pipeline-note",
        0,
        78,
        "Owner intent stays separate from agent implementation.",
        { size: 12, color: MUTED },
      ),
    ],
  },
  {
    id: "composer-review",
    name: "Review boundary",
    description: "Propose, review, then deploy separately",
    collection: "composer",
    width: 560,
    height: 176,
    elements: [
      ...chip("composer-review-agent", 0, 0, "Agent proposal", {
        width: 170,
        accent: BLUE,
        tint: BLUE_TINT,
      }),
      ...chip("composer-review-owner", 214, 0, "Owner decision", {
        width: 170,
        accent: ORANGE,
        tint: ORANGE_TINT,
      }),
      ...chip("composer-review-deploy", 428, 0, "Qualified deploy", {
        width: 132,
        accent: GREEN,
        tint: GREEN_TINT,
      }),
      arrow("composer-review-arrow-1", 170, 27, 44, 0, { stroke: BLUE }),
      arrow("composer-review-arrow-2", 384, 27, 44, 0, { stroke: ORANGE }),
      text(
        "composer-review-note",
        0,
        74,
        "Accepting a proposal stores the digest. It does not execute anything.",
        { size: 12, color: MUTED },
      ),
    ],
  },
  {
    id: "infra-runtime",
    name: "Cloudflare runtime",
    description: "Visitor, Access, Worker, data",
    collection: "infrastructure",
    width: 760,
    height: 370,
    elements: [
      ...flow("infra-runtime", 0, 20, ["Browser", "Access", "Worker"], {
        width: 150,
        gap: 34,
        accent: BLUE,
        tint: BLUE_TINT,
      }),
      ...storageStack("infra-storage", 530, 20),
      arrow("infra-runtime-to-data", 492, 47, 38, 40, { stroke: BLUE }),
      text(
        "infra-runtime-note",
        0,
        330,
        "Access protects owner routes. Public routes stay narrow and explicit.",
        { size: 12, color: MUTED },
      ),
    ],
  },
  {
    id: "infra-trust",
    name: "Trust lanes",
    description: "Visitor, owner and agent authority",
    collection: "infrastructure",
    width: 590,
    height: 210,
    elements: [
      rectangle("infra-trust-visitor", 0, 0, 570, 52, {
        stroke: GREEN,
        fill: GREEN_TINT,
      }),
      text("infra-trust-visitor-title", 18, 9, "Visitor", {
        size: 15,
        color: INK,
      }),
      text(
        "infra-trust-visitor-note",
        130,
        11,
        "View published apps · submit an enquiry",
        { size: 12, color: MUTED },
      ),
      rectangle("infra-trust-owner", 0, 68, 570, 52, {
        stroke: ORANGE,
        fill: ORANGE_TINT,
      }),
      text("infra-trust-owner-title", 18, 77, "Owner", {
        size: 15,
        color: INK,
      }),
      text(
        "infra-trust-owner-note",
        130,
        79,
        "Review · approve · publish · revoke",
        { size: 12, color: MUTED },
      ),
      rectangle("infra-trust-agent", 0, 136, 570, 52, {
        stroke: BLUE,
        fill: BLUE_TINT,
      }),
      text("infra-trust-agent-title", 18, 145, "Agent", {
        size: 15,
        color: INK,
      }),
      text(
        "infra-trust-agent-note",
        130,
        147,
        "Propose only · no privileged execution",
        { size: 12, color: MUTED },
      ),
    ],
  },
  {
    id: "game-loop",
    name: "Game loop",
    description: "Play, challenge, reward, progress",
    collection: "games",
    width: 760,
    height: 160,
    elements: [
      ...flow("game-loop", 0, 10, ["Play", "Challenge", "Reward", "Progress"], {
        width: 150,
        gap: 34,
        accent: VIOLET,
        tint: VIOLET_TINT,
      }),
      text(
        "game-loop-note",
        0,
        108,
        "One more round: add the player choice and the stake.",
        { size: 12, color: MUTED },
      ),
    ],
  },
  {
    id: "music-release",
    name: "Release path",
    description: "Create, master, publish, listen",
    collection: "music",
    width: 760,
    height: 210,
    elements: [
      ...flow(
        "music-release",
        0,
        10,
        ["Create", "Master", "Publish", "Listen"],
        { width: 150, gap: 34, accent: GREEN, tint: GREEN_TINT },
      ),
      ...[18, 34, 52, 44, 64, 78, 58, 40, 64, 50, 34, 22].map((height, index) =>
        rectangle(
          `music-wave-${index}`,
          18 + index * 34,
          120 + (80 - height),
          18,
          height,
          {
            stroke: GREEN,
            fill: index % 2 ? GREEN_TINT : GREEN,
            strokeWidth: 1,
          },
        ),
      ),
      text("music-wave-note", 18, 168, "Release master · 24-bit / 48 kHz", {
        size: 10,
        color: MUTED,
      }),
    ],
  },
  {
    id: "general-browser",
    name: "Browser frame",
    description: "A real page wireframe",
    collection: "general",
    width: 360,
    height: 210,
    elements: browserFrame("general-browser", 0, 0),
  },
  {
    id: "general-phone",
    name: "Phone frame",
    description: "Narrow screen with a clear action",
    collection: "general",
    width: 150,
    height: 300,
    elements: phoneFrame("general-phone", 0, 0),
  },
  {
    id: "general-before-after",
    name: "Before / after",
    description: "Two pages, one concrete change",
    collection: "general",
    width: 780,
    height: 240,
    elements: [
      ...browserFrame("general-before", 0, 0, {
        width: 340,
        height: 190,
        title: "Before",
        accent: MUTED,
        url: "before.example",
        rows: [0.36, 0.7, 0.56, 0.32],
      }),
      ...browserFrame("general-after", 410, 0, {
        width: 340,
        height: 190,
        title: "After",
        accent: ORANGE,
        url: "after.example",
        rows: [0.82, 0.64, 0.72, 0.46],
      }),
      arrow("general-before-after-arrow", 352, 95, 46, 0, { stroke: ORANGE }),
    ],
  },
  {
    id: "general-launch",
    name: "Launch checklist",
    description: "Five checks before calling it live",
    collection: "general",
    width: 300,
    height: 250,
    elements: checklist("general-launch", 0, 0),
  },
  ...compositionSpecs,
  ...architectureModels.map((entry) => {
    const block = architectureBlock(entry);
    return {
      id: block.id,
      name: `${entry.title} architecture`,
      description: entry.subtitle,
      collection: "architecture",
      project: entry.key,
      width: block.width,
      height: block.height,
      native: false,
      elements: block.elements,
    };
  }),
];

/**
 * Project topics shown in "New content". These are diagram palettes, not
 * claims about a separate product identity; brand state lives above.
 */
export const projects = {
  composer: {
    label: "Composer",
    stroke: ORANGE,
    fill: ORANGE_TINT,
    topic: "App Composer",
  },
  infrastructure: {
    label: "Infrastructure",
    stroke: BLUE,
    fill: BLUE_TINT,
    topic: "Cloudflare runtime",
  },
  game: {
    label: "Game design",
    stroke: VIOLET,
    fill: VIOLET_TINT,
    topic: "Games",
  },
  music: {
    label: "Music / FM",
    stroke: GREEN,
    fill: GREEN_TINT,
    topic: "Music",
  },
  general: {
    label: "General",
    stroke: INK,
    fill: "#F5F5F4",
    topic: "Neutral wireframes",
  },
};

const projectPalettes = Object.fromEntries(
  Object.entries(projects).map(([key, value]) => [
    key,
    { accent: value.stroke, tint: value.fill },
  ]),
);

/** Starting examples shared by the editor toolbar and the MCP adapter. */
export const presetCatalog = {
  portfolio: {
    label: "Portfolio map",
    notes: "The maintained apps, their owner and audience.",
  },
  journey: {
    label: "Creator journey",
    notes: "One owner · independent apps · shared discovery",
  },
  architecture: {
    label: "Service architecture",
    notes: "Draw the trust boundaries, then connect the real services.",
  },
  game: {
    label: "Game loop",
    notes: "An editable loop: add the player choices and the stakes.",
  },
  release: {
    label: "Music release",
    notes: "Add the release details, artwork and distribution paths.",
  },
  beforeAfter: {
    label: "Before / after",
    notes: "Show the concrete problem and the resulting experience.",
  },
};

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function portfolioMap(palette, ink) {
  /** @type {(ReturnType<typeof appCard>[number] | ReturnType<typeof arrow>)[]} */
  const elements = [
    text("preset-title", 80, 54, "Portfolio map", { size: 32, color: ink }),
    text(
      "preset-note",
      80,
      104,
      "One owner, independent apps, shared discovery. Rename, move or delete any block.",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...chip("preset-owner", 80, 180, "Owner", {
      width: 180,
      accent: palette.accent,
      tint: palette.tint,
    }),
    arrow("preset-owner-arrow", 260, 207, 44, 0, { stroke: palette.accent }),
    ...chip("preset-composer", 304, 180, "App Composer", {
      width: 190,
      accent: palette.accent,
      tint: palette.tint,
    }),
    arrow("preset-apps-arrow", 494, 207, 44, 0, { stroke: palette.accent }),
  ];
  const grid = apps.slice(0, 6);
  grid.forEach((app, index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    elements.push(
      ...appCard(
        `preset-app-${app.key}`,
        570 + column * 260,
        120 + row * 146,
        app,
        { width: 240, height: 124, titleSize: 19 },
      ),
    );
  });
  elements.push(
    ...chip("preset-audience", 570, 430, "Audience", {
      width: 180,
      accent: GREEN,
      tint: GREEN_TINT,
    }),
    text(
      "preset-footer",
      80,
      500,
      "Each app keeps its own source, release and data boundary.",
      { size: 12, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
  );
  return elements;
}

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function creatorJourney(palette, ink) {
  return [
    text("preset-title", 80, 54, "Creator journey", { size: 32, color: ink }),
    text(
      "preset-note",
      80,
      104,
      "One owner · independent apps · shared discovery",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...flow(
      "preset-flow",
      80,
      180,
      ["Creator", "Composer", "Mini-apps", "Audience"],
      { width: 180, gap: 32, accent: palette.accent, tint: palette.tint },
    ),
    ...apps.slice(0, 4).flatMap((app, index) =>
      appCard(`preset-card-${app.key}`, 80 + index * 260, 300, app, {
        width: 240,
        height: 124,
        titleSize: 19,
      }),
    ),
    text(
      "preset-footer",
      80,
      460,
      "Approval, deployment and data ownership stay separate.",
      { size: 12, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
  ];
}

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function architecture(palette, ink) {
  const elements = [
    text("preset-title", 80, 54, "Service architecture", {
      size: 32,
      color: ink,
    }),
    text(
      "preset-note",
      80,
      104,
      "Draw the trust boundaries, then connect the real services.",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...flow("preset-flow", 80, 180, ["Browser", "Access", "Worker"], {
      width: 170,
      gap: 36,
      accent: palette.accent,
      tint: palette.tint,
    }),
    ...storageStack("preset-storage", 740, 170, palette.accent),
    arrow("preset-data-arrow", 666, 207, 74, 0, { stroke: palette.accent }),
    text(
      "preset-footer",
      80,
      520,
      "Public routes stay narrow. Owner routes stay behind Access.",
      { size: 12, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
  ];
  return elements;
}

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function gameLoop(palette, ink) {
  return [
    text("preset-title", 80, 54, "Game loop", { size: 32, color: ink }),
    text(
      "preset-note",
      80,
      104,
      "An editable loop: add the player choices and the stakes.",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...flow(
      "preset-flow",
      80,
      180,
      ["Play", "Challenge", "Reward", "One more round"],
      { width: 180, gap: 32, accent: palette.accent, tint: palette.tint },
    ),
    text(
      "preset-footer",
      80,
      300,
      "Progress: unlock, level up, collect, compare.",
      { size: 12, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
  ];
}

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function musicRelease(palette, ink) {
  return [
    text("preset-title", 80, 54, "Music release", { size: 32, color: ink }),
    text(
      "preset-note",
      80,
      104,
      "Add the release details, artwork and distribution paths.",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...flow("preset-flow", 80, 180, ["Create", "Master", "Publish", "Listen"], {
      width: 180,
      gap: 32,
      accent: palette.accent,
      tint: palette.tint,
    }),
    ...[20, 38, 56, 44, 68, 82, 60, 42, 68, 52, 36, 24].map((height, index) =>
      rectangle(
        `preset-wave-${index}`,
        82 + index * 38,
        330 + (80 - height),
        20,
        height,
        {
          stroke: palette.accent,
          fill: index % 2 ? palette.tint : palette.accent,
          strokeWidth: 1,
        },
      ),
    ),
    text("preset-footer", 80, 440, "Release master · artwork · distribution", {
      size: 12,
      color: ink === INK ? MUTED : "#D4D4D8",
    }),
  ];
}

/**
 * @param {typeof projectPalettes[string]} palette
 * @param {string} ink
 */
function beforeAfter(palette, ink) {
  return [
    text("preset-title", 80, 54, "Before / after", { size: 32, color: ink }),
    text(
      "preset-note",
      80,
      104,
      "Show the concrete problem and the resulting experience.",
      { size: 16, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
    ...browserFrame("preset-before", 80, 190, {
      width: 340,
      height: 210,
      title: "Before",
      accent: MUTED,
      url: "before.example",
      labelColor: ink,
      rows: [0.36, 0.7, 0.56, 0.32],
    }),
    ...browserFrame("preset-after", 490, 190, {
      width: 340,
      height: 210,
      title: "After",
      accent: palette.accent,
      url: "after.example",
      labelColor: ink,
      rows: [0.82, 0.64, 0.72, 0.46],
    }),
    arrow("preset-change-arrow", 432, 295, 44, 0, { stroke: palette.accent }),
    text(
      "preset-footer",
      80,
      460,
      "Name the change, the evidence and the owner decision.",
      { size: 12, color: ink === INK ? MUTED : "#D4D4D8" },
    ),
  ];
}

export const presetBuilders = {
  portfolio: portfolioMap,
  journey: creatorJourney,
  architecture,
  game: gameLoop,
  release: musicRelease,
  beforeAfter,
};

/**
 * @param {keyof typeof presetBuilders} name
 * @param {string} [project]
 * @param {string} [ink]
 */
export function buildPreset(name, project = "composer", ink = INK) {
  const builder = presetBuilders[name];
  if (!builder) throw new Error("Choose a supported example.");
  const palette = projectPalettes[project] ?? projectPalettes.composer;
  return builder(palette, ink);
}

export function libraryItemNames() {
  return librarySpecs.map((item) => item.name);
}
