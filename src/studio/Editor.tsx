import {
  ArrowLeft,
  Brush,
  Copy,
  Download,
  Eraser,
  Hand,
  Maximize,
  Pentagon,
  Plus,
  Redo2,
  Save,
  SplitSquareHorizontal,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { API_URL } from '../config/env';
import type { Project } from '../api/types';
import { Button, ButtonLink } from '../components/Button';
import { Disclaimer } from '../components/Disclaimer';
import { Segmented, Slider } from '../components/Field';
import { Glass } from '../components/Glass';
import { cx } from '../lib/cx';
import { canvasToBlob, createCanvas, downloadBlob } from '../lib/image';
import { toast } from '../lib/toast';
import { useSaveProject } from '../queries';
import { draftKey, readDraft, removeDraft, writeDraft } from './draft';
import { historyReducer, startHistory } from './history';
import { PaintPanel } from './PaintPanel';
import { isMarked } from './points';
import { DesignRenderer, makeThumbnail } from './renderer';
import { type CanvasHandle, StudioCanvas, type Tool } from './StudioCanvas';
import {
  type Design,
  MAX_NAME,
  MAX_STEPS,
  MAX_WALLS,
  newWall,
  type Paint,
  type Step,
  type Wall,
} from './types';

/** Smaller than the photo, so moving a slider stays smooth. Downloads use the full photo. */
const EDIT_SIZE = 1400;

/** Loads the pictures of "image" patterns that the walls use. */
function usePictures(walls: Wall[]) {
  const [pictures, setPictures] = useState<
    ReadonlyMap<string, HTMLImageElement>
  >(new Map());
  const wanted = [
    ...new Set(
      walls.flatMap(({ paint }) =>
        paint.type === 'pattern' && paint.shape === 'image' && paint.patternId
          ? [paint.patternId]
          : [],
      ),
    ),
  ].join();
  useEffect(() => {
    let current = true;
    for (const id of wanted ? wanted.split(',') : []) {
      const image = new Image();
      // Without this the browser would not let us read the painted picture back.
      image.crossOrigin = 'anonymous';
      image.onload = () =>
        current && setPictures((old) => new Map(old).set(id, image));
      image.onerror = () =>
        current && toast.error("The pattern's picture did not load.");
      image.src = `${API_URL}/api/patterns/${id}/image`;
    }
    return () => void (current = false);
  }, [wanted]);
  return pictures;
}

interface EditorProps {
  photo: ImageBitmap;
  photoId: string;
  userId: string;
  /** What to start with: a saved design, or an empty one. */
  initial: Design;
  designId?: string;
  onSaved: (project: Project) => void;
}

export function Editor({
  photo,
  photoId,
  userId,
  initial,
  designId: firstId,
  onSaved,
}: EditorProps) {
  const [designId, setDesignId] = useState(firstId);
  const [saved, setSaved] = useState(initial);
  const key = draftKey(userId, { photoId, designId });

  const [history, dispatch] = useReducer(historyReducer, initial, (design) => {
    const start = startHistory(design);
    const draft = readDraft(key);
    // The draft is one step after the saved design, so Undo goes back to it.
    return draft
      ? historyReducer(start, { type: 'change', design: draft })
      : start;
  });
  const design = history.present;
  const dirty = design !== saved;

  const [wallIndex, setWallIndex] = useState(0);
  // Undo can remove the selected wall.
  const index = Math.min(wallIndex, design.walls.length - 1);
  const wall = design.walls[index];

  const [tool, setTool] = useState<Tool>('brush');
  const [mode, setMode] = useState<Step['mode']>('add');
  const [brushSize, setBrushSize] = useState(0.05);
  const [compare, setCompare] = useState<number | null>(null);
  const [corners, setCorners] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const canvas = useRef<CanvasHandle>(null);

  const renderer = useMemo(() => new DesignRenderer(photo, EDIT_SIZE), [photo]);
  const pictures = usePictures(design.walls);
  const save = useSaveProject();

  // ---- Draft ----

  const restored = useRef(history.past.length > 0);
  useEffect(() => {
    if (!restored.current) return;
    restored.current = false;
    toast.success('Your unsaved changes are back. Undo removes them.');
  }, []);

  useEffect(() => {
    if (!dirty) return removeDraft(key);
    const timer = setTimeout(() => writeDraft(key, design), 300);
    return () => clearTimeout(timer);
  }, [dirty, design, key]);

  // ---- Changes ----

  const change = (next: Partial<Design>, changeKey?: string) =>
    dispatch({
      type: 'change',
      design: { ...design, ...next },
      key: changeKey,
    });

  const changeWall = (next: Partial<Wall>, changeKey?: string) =>
    change(
      {
        walls: design.walls.map((w, i) =>
          i === index ? { ...w, ...next } : w,
        ),
      },
      changeKey && `${changeKey}-${index}`,
    );

  const addStep = (step: Step) => {
    if (step.mode === 'erase' && !isMarked(wall.steps)) return;
    if (wall.steps.length >= MAX_STEPS)
      return toast.error(
        'This wall has too many strokes. Undo a few, or add a new wall.',
      );
    changeWall({ steps: [...wall.steps, step] });
  };

  const addWall = () => {
    change({ walls: [...design.walls, newWall(design.walls.length)] });
    setWallIndex(design.walls.length);
    setMode('add');
  };

  const removeWall = () => {
    change({ walls: design.walls.filter((_, i) => i !== index) });
    setWallIndex(Math.max(0, index - 1));
  };

  const changePaint = (next: Partial<Paint>, changeKey?: string) =>
    changeWall({ paint: { ...wall.paint, ...next } }, changeKey);

  // ---- Save and download ----

  const draw = (size: number) => {
    const painter =
      size === EDIT_SIZE ? renderer : new DesignRenderer(photo, size);
    const target = createCanvas(painter.width, painter.height);
    painter.render(target, design.walls, pictures);
    return target;
  };

  const saveAs = (id: string | undefined, name: string) => {
    if (!design.walls.some((w) => isMarked(w.steps)))
      return toast.error('Mark a wall first, then save.');
    if (!name) return toast.error('Give the design a name first.');
    const wallNames = design.walls.map((w, i) => ({
      ...w,
      name: w.name.trim() || `Wall ${i + 1}`,
    }));
    save.mutate(
      {
        id,
        data: {
          photoId,
          name,
          walls: wallNames,
          thumbnail: makeThumbnail(draw(EDIT_SIZE)),
        },
      },
      {
        onSuccess: (project) => {
          removeDraft(key);
          // Changes made while the save was running stay marked as unsaved.
          setSaved(design);
          setDesignId(project.id);
          onSaved(project);
        },
      },
    );
  };

  const download = async () => {
    setDownloading(true);
    try {
      const blob = await canvasToBlob(
        draw(Math.max(photo.width, photo.height)),
        'image/jpeg',
        0.93,
      );
      const name = design.name.trim().replace(/[^\p{L}\p{N} _-]/gu, '');
      downloadBlob(blob, `${name || 'My wall'}.jpg`);
    } catch {
      toast.error('The picture could not be made. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  // ---- Keyboard ----

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.matches('input:not([type=range]), textarea')) return;
      const letter = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey) {
        if (letter !== 'z' && letter !== 'y') return;
        event.preventDefault();
        dispatch({ type: letter === 'y' || event.shiftKey ? 'redo' : 'undo' });
      } else if (event.key === 'Escape') canvas.current?.cancelShape();
      // Enter on a button presses that button.
      else if (event.key === 'Enter' && !target.closest('button, a'))
        canvas.current?.finishShape();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // A half-finished shape is dropped when the user does something else.
  const chooseTool = (next: Tool) => {
    canvas.current?.cancelShape();
    setTool(next);
  };
  const toggleCompare = () => {
    canvas.current?.cancelShape();
    setCompare(compare === null ? 0.5 : null);
  };

  const hint =
    compare !== null
      ? 'Drag the line to compare the old wall with the new one.'
      : tool === 'move'
        ? 'Drag the photo to move it. Use the buttons or the mouse wheel to zoom.'
        : tool === 'brush'
          ? mode === 'add'
            ? 'Paint over the wall. Use a small brush near edges.'
            : 'Paint over the places that are not wall.'
          : corners < 3
            ? `Click the corners of the ${mode === 'add' ? 'wall' : 'part to remove'}, one by one.`
            : 'Click the first corner again to close the shape, or press "Close shape".';

  return (
    <div className="flex min-h-dvh flex-col gap-3 p-3 lg:h-dvh">
      <Glass className="flex flex-wrap items-center gap-2 p-2.5">
        <ButtonLink
          to="/app"
          variant="ghost"
          size="icon"
          aria-label="Back to the dashboard"
        >
          <ArrowLeft size={20} />
        </ButtonLink>
        <input
          aria-label="Name of the design"
          value={design.name}
          maxLength={MAX_NAME}
          onChange={(e) => change({ name: e.target.value }, 'name')}
          className="focus:bg-white hover:bg-white/60 min-w-32 flex-1 rounded-lg px-2 py-1.5 font-semibold"
        />
        <span role="status" className="text-muted px-1 text-sm">
          {dirty ? 'Unsaved changes' : designId ? 'Saved' : ''}
        </span>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          disabled={!history.past.length}
          onClick={() => dispatch({ type: 'undo' })}
        >
          <Undo2 size={20} />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Redo"
          title="Redo (Ctrl+Y)"
          disabled={!history.future.length}
          onClick={() => dispatch({ type: 'redo' })}
        >
          <Redo2 size={20} />
        </Button>
        <Button
          variant="outline"
          aria-pressed={compare !== null}
          className="aria-pressed:bg-brand-600 aria-pressed:text-white"
          onClick={toggleCompare}
        >
          <SplitSquareHorizontal size={18} /> Before / after
        </Button>
        <Button
          variant="outline"
          loading={downloading}
          onClick={() => void download()}
        >
          {!downloading && <Download size={18} />} Download
        </Button>
        {designId && (
          <Button
            variant="outline"
            disabled={save.isPending}
            onClick={() =>
              saveAs(
                undefined,
                `${design.name.trim().slice(0, MAX_NAME - 5)} copy`,
              )
            }
          >
            <Copy size={18} /> Save as copy
          </Button>
        )}
        <Button
          loading={save.isPending}
          onClick={() => saveAs(designId, design.name.trim())}
        >
          {!save.isPending && <Save size={18} />} Save
        </Button>
      </Glass>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <section
          aria-label="Your room"
          className="glass rounded-card relative flex min-h-0 flex-col overflow-hidden"
        >
          <div className="border-line/70 flex flex-wrap items-center gap-3 border-b p-2.5">
            <Segmented
              label="Tool"
              value={tool}
              onChange={chooseTool}
              options={[
                { value: 'brush', label: 'Brush', icon: Brush },
                { value: 'polygon', label: 'Corners', icon: Pentagon },
                { value: 'move', label: 'Move', icon: Hand },
              ]}
            />
            {tool !== 'move' && (
              <Segmented
                label="Add or erase"
                value={mode}
                onChange={setMode}
                options={[
                  { value: 'add', label: 'Add', icon: Plus },
                  { value: 'erase', label: 'Erase', icon: Eraser },
                ]}
              />
            )}
            {tool === 'brush' && (
              <div className="w-40">
                <Slider
                  label="Brush size"
                  shown={`${Math.round(brushSize * 100)}`}
                  min={0.01}
                  max={0.2}
                  step={0.01}
                  value={brushSize}
                  onChange={setBrushSize}
                />
              </div>
            )}
            {tool === 'polygon' && corners > 0 && (
              <>
                <Button
                  size="sm"
                  disabled={corners < 3}
                  onClick={() => canvas.current?.finishShape()}
                >
                  Close shape
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => canvas.current?.cancelShape()}
                >
                  Cancel shape
                </Button>
              </>
            )}
            <div className="ml-auto flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Zoom out"
                onClick={() => canvas.current?.zoom(1 / 1.4)}
              >
                <ZoomOut size={20} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Zoom in"
                onClick={() => canvas.current?.zoom(1.4)}
              >
                <ZoomIn size={20} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Show the whole photo"
                onClick={() => canvas.current?.fit()}
              >
                <Maximize size={20} />
              </Button>
            </div>
          </div>
          <div className="relative h-[58dvh] min-h-0 lg:h-auto lg:flex-1">
            <div className="absolute inset-0">
              <StudioCanvas
                ref={canvas}
                renderer={renderer}
                walls={design.walls}
                pictures={pictures}
                tool={tool}
                mode={mode}
                brushSize={brushSize}
                liveColor={wall.paint.color1}
                compare={compare}
                onCompare={setCompare}
                onStep={addStep}
                onShapeChange={setCorners}
              />
            </div>
          </div>
          <p className="text-muted border-line/70 border-t px-4 py-2.5 text-sm">
            {hint}
          </p>
        </section>

        <Glass className="space-y-6 lg:overflow-y-auto">
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h2>Walls</h2>
              <Button
                variant="ghost"
                size="sm"
                disabled={design.walls.length >= MAX_WALLS}
                onClick={addWall}
              >
                <Plus size={16} /> Add wall
              </Button>
            </div>
            <ul className="space-y-1.5">
              {design.walls.map((w, i) => (
                <li
                  key={i}
                  className={cx(
                    'rounded-control flex items-center gap-1 border pr-1',
                    i === index
                      ? 'border-brand-400 bg-white/80'
                      : 'border-transparent hover:bg-white/50',
                  )}
                >
                  <button
                    type="button"
                    aria-label={`Select ${w.name}`}
                    aria-pressed={i === index}
                    onClick={() => setWallIndex(i)}
                    className="p-2"
                  >
                    <span
                      className="block size-7 rounded-md border border-black/10"
                      style={{
                        background:
                          w.paint.type === 'solid'
                            ? w.paint.color1
                            : `linear-gradient(${w.paint.color1} 50%, ${w.paint.color2} 50%)`,
                      }}
                    />
                  </button>
                  <input
                    aria-label={`Name of wall ${i + 1}`}
                    value={w.name}
                    maxLength={40}
                    onFocus={() => setWallIndex(i)}
                    onChange={(e) =>
                      changeWall({ name: e.target.value }, 'wall-name')
                    }
                    className="min-w-0 flex-1 rounded bg-transparent px-1 py-1 text-sm font-medium"
                  />
                  {!isMarked(w.steps) && (
                    <span className="text-muted text-xs">Not marked</span>
                  )}
                  {i === index && design.walls.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${w.name}`}
                      onClick={removeWall}
                    >
                      <Trash2 size={16} />
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-3">Paint</h2>
            <PaintPanel key={index} paint={wall.paint} onChange={changePaint} />
          </section>
          <Disclaimer />
        </Glass>
      </div>
    </div>
  );
}
