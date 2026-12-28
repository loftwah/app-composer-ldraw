import { useEffect, useRef, useState } from "react";
import { exportToBlob } from "@excalidraw/excalidraw";
import {
  makePreset,
  preparePresetFont,
  presets,
  projects,
  type Preset,
  type Project,
} from "./presets";
import { CopyImageButton } from "./CopyImageButton";
import { validateScene } from "./scene.mjs";

export function exampleLink(hash: string) {
  const match = /^#examples\/(\w+)\/(\w+)$/.exec(hash);
  if (!match) return;
  const key = (Object.keys(presets) as Preset[]).find((id) => id === match[1]);
  const project = (Object.keys(projects) as Project[]).find(
    (id) => id === match[2],
  );
  return key && project ? { key, project } : undefined;
}

function CopyExampleLink({ example }: { example: Example }) {
  const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
  const url = new URL(
    "/#examples/" + example.key + "/" + example.project,
    location.origin,
  ).href;
  const label = presets[example.key].label;
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch {
      setState("manual");
    }
  }
  return (
    <>
      <button
        type="button"
        aria-label={"Copy link to " + label}
        onClick={() => void copy()}
      >
        Copy link
      </button>
      <span className="copy-image-status" role="status">
        {state === "copied" && "Example link copied."}
        {state === "manual" && (
          <label>
            Copy this example link
            <input
              readOnly
              value={url}
              onFocus={(event) => event.target.select()}
            />
          </label>
        )}
      </span>
    </>
  );
}

type Example = {
  key: Preset;
  project: Project;
  image: Blob;
  preview: string;
  source: string;
  elements: ReturnType<typeof makePreset>;
};

type Props = {
  project: Project;
  onClose: () => void;
  onAdd: (example: Example) => boolean;
};

// Only the selected palette and native preset builders reach this dialog.
// Serialising the current editor here would include unrelated private files.
export function ExampleGallery({ project: initial, onClose, onAdd }: Props) {
  const [linked] = useState(() => exampleLink(location.hash));
  const [project, setProject] = useState(linked?.project ?? initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const [examples, setExamples] = useState<Example[]>([]);
  const [expanded, setExpanded] = useState<Preset>();
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current!.showModal();
  }, []);

  useEffect(() => {
    let disposed = false;
    const urls: string[] = [];
    const local = (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      urls.push(url);
      return url;
    };
    async function build() {
      await preparePresetFont();
      // Render sequentially so the first drawing is usable immediately and
      // closing the dialog stops the rest of the work.
      const keys = Object.keys(presets) as Preset[];
      if (linked) keys.unshift(...keys.splice(keys.indexOf(linked.key), 1));
      for (const key of keys) {
        if (disposed) return;
        const elements = makePreset(key, project);
        const appState = { viewBackgroundColor: "#ffffff" };
        const scene = validateScene({
          type: "excalidraw",
          version: 2,
          source: "https://ldraw.loftwah.com",
          elements,
          appState,
          files: {},
        });
        const blob = await exportToBlob({
          elements,
          files: {},
          appState: {
            ...appState,
            exportBackground: true,
            exportEmbedScene: false,
          },
          exportPadding: 28,
          mimeType: "image/png",
        });
        if (disposed) return;
        const preview = local(blob);
        const source = local(
          new Blob([JSON.stringify(scene)], { type: "application/json" }),
        );
        setExamples((previous) => [
          ...previous,
          { key, elements, preview, source, project, image: blob },
        ]);
      }
    }
    void build().catch((failure) => {
      if (!disposed)
        setError(
          failure instanceof Error
            ? failure.message
            : "Examples unavailable. Your drawing is unchanged.",
        );
    });
    return () => {
      disposed = true;
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, [project, linked]);

  return (
    <dialog
      ref={dialog}
      className="example-gallery"
      aria-labelledby="examples-title"
      onClose={onClose}
      onKeyDown={(event) => {
        event.stopPropagation();
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s")
          event.preventDefault();
      }}
    >
      <header>
        <h2 id="examples-title">Editable examples</h2>
        <button onClick={() => dialog.current?.close()}>Close</button>
      </header>
      <p className="examples-intro">
        <img
          src="/portfolio/thumbs/ldraw-line-studio.webp"
          alt=""
          width="112"
          height="63"
        />
        Copy a picture for a slide or send a link to this example in your chosen
        colours. Your drawing stays private.
      </p>
      <p>
        Tap a detail to enlarge it. Choose Fit to see the whole drawing.
        Save editable to pick up where you left off on another device.
      </p>
      <label className="example-colours">
        Example colours
        <select
          value={project}
          onChange={(event) => {
            setExamples([]);
            setError("");
            setExpanded(undefined);
            setProject(event.target.value as Project);
          }}
        >
          {Object.entries(projects).map(([key, value]) => (
            <option key={key} value={key}>
              {value.label}
            </option>
          ))}
        </select>
        <svg width="86" height="36" viewBox="0 0 86 36" aria-hidden="true"
          stroke={projects[project].stroke} fill={projects[project].fill} strokeWidth="2.5">
          <rect x="2" y="5" width="30" height="26" rx="4" />
          <path d="M32 18h20m-7-6 7 6-7 6" fill="none" strokeLinejoin="round" />
          <circle cx="69" cy="18" r="14" />
        </svg>
      </label>
      {!error && examples.length < Object.keys(presets).length && (
        <div className="example-progress">
          <progress aria-label="Examples drawn" value={examples.length} max={Object.keys(presets).length} />
          <span>{examples.length} / {Object.keys(presets).length}</span>
        </div>
      )}
      <div className="example-grid">
        {examples.map((example) => {
          const { label, notes } = presets[example.key];
          return (
            <article key={example.project + example.key} aria-label={label}>
              <div
                className="example-paper"
                id={"paper-" + example.key}
                data-zoom={expanded === example.key || undefined}
                tabIndex={expanded === example.key ? 0 : undefined}
              >
                <img
                  src={example.preview}
                  alt={label + " diagram"}
                  draggable={false}
                  onClick={(event) => {
                    if (expanded === example.key) return;
                    const image = event.currentTarget;
                    const paper = image.parentElement!;
                    const box = image.getBoundingClientRect();
                    // The image uses object-fit: contain. Map a point through
                    // the letterboxing before switching to native resolution.
                    const scale = Math.min(
                      box.width / image.naturalWidth,
                      box.height / image.naturalHeight,
                    );
                    if (!Number.isFinite(scale) || !scale) return;
                    const x = image.naturalWidth / 2 +
                      (event.clientX - box.left - box.width / 2) / scale;
                    const y = image.naturalHeight / 2 +
                      (event.clientY - box.top - box.height / 2) / scale;
                    setExpanded(example.key);
                    requestAnimationFrame(() => {
                      if (!paper.isConnected || !paper.dataset.zoom) return;
                      paper.scrollLeft = x - paper.clientWidth / 2;
                      paper.scrollTop = y - paper.clientHeight / 2;
                      paper.focus({ preventScroll: true });
                    });
                  }}
                />
              </div>
              <div className="example-title">
                <h3>{label}</h3>
                <button
                  aria-controls={"paper-" + example.key}
                  aria-expanded={expanded === example.key}
                  aria-label={
                    expanded === example.key
                      ? "Fit " + label
                      : "Zoom into " + label
                  }
                  onClick={() =>
                    setExpanded(
                      expanded === example.key ? undefined : example.key,
                    )
                  }
                >
                  {expanded === example.key ? "Fit" : "Zoom in"}
                </button>
              </div>
              <p>{notes}</p>
              <div className="example-actions">
                <a
                  href={example.source}
                  download={`ldraw-${example.key}.excalidraw`}
                  aria-label={`Save editable ${label}`}
                >
                  Save editable
                </a>
                <a
                  href={example.preview}
                  download={`ldraw-${example.key}.png`}
                  aria-label={`Save PNG of ${label}`}
                >
                  Save PNG
                </a>
                <CopyExampleLink example={example} />
                <CopyImageButton
                  label={"Copy image of " + label}
                  image={() => example.image}
                  fallback="Choose Save PNG instead."
                />
                <button
                  className="primary"
                  aria-label={`Add ${label} to canvas`}
                  onClick={() => {
                    if (onAdd(example)) dialog.current?.close();
                    else
                      setError(
                        "Couldn’t add this example. Try again when the editor is ready.",
                      );
                  }}
                >
                  Add to canvas
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : examples.length < Object.keys(presets).length ? (
        <p role="status">Drawing examples…</p>
      ) : null}
    </dialog>
  );
}
