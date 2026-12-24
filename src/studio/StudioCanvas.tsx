import type Konva from 'konva';
import {
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Circle, Group, Image, Label, Layer, Line, Rect, Stage, Tag, Text } from 'react-konva';
import { createCanvas } from '../lib/image';
import { addPoint, MAX_NUMBERS, toPixels } from './points';
import type { DesignRenderer } from './renderer';
import type { Step, Wall } from './types';

export type Tool = 'brush' | 'polygon' | 'move';

export interface CanvasHandle {
  zoom: (factor: number) => void;
  fit: () => void;
  finishShape: () => void;
  cancelShape: () => void;
}

interface Props {
  ref: RefObject<CanvasHandle | null>;
  renderer: DesignRenderer;
  walls: Wall[];
  pictures: ReadonlyMap<string, HTMLImageElement>;
  tool: Tool;
  mode: Step['mode'];
  /** Brush width as a part of the photo's width. */
  brushSize: number;
  liveColor: string;
  /** Where the before/after line is, 0 to 1. Null means the comparison is off. */
  compare: number | null;
  onCompare: (at: number) => void;
  onStep: (step: Step) => void;
  /** Tells the page how many corners the open shape has. */
  onShapeChange: (corners: number) => void;
}

const ACCENT = '#7431d8';
const MAX_ZOOM = 8;

export function StudioCanvas({
  ref,
  renderer,
  walls,
  pictures,
  tool,
  mode,
  brushSize,
  liveColor,
  compare,
  onCompare,
  onStep,
  onShapeChange,
}: Props) {
  const { width, height } = renderer;
  const holder = useRef<HTMLDivElement>(null);
  const stage = useRef<Konva.Stage>(null);
  const layer = useRef<Konva.Layer>(null);
  const strokeLine = useRef<Konva.Line>(null);
  const cursor = useRef<Konva.Circle>(null);
  const stroke = useRef<number[] | null>(null);
  const [painted] = useState(() => createCanvas(width, height));
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const [corners, setCorners] = useState<number[]>([]);
  const [pointer, setPointer] = useState<[number, number] | null>(null);

  // ---- The painted picture ----

  useEffect(() => {
    // At most one drawing per screen refresh, however fast a slider moves.
    const frame = requestAnimationFrame(() => {
      renderer.render(painted, walls, pictures);
      layer.current?.batchDraw();
    });
    return () => cancelAnimationFrame(frame);
  }, [renderer, painted, walls, pictures]);

  // ---- Size and zoom ----

  const fitView = useCallback(
    (box: { width: number; height: number }) => {
      const scale = Math.min(box.width / width, box.height / height) * 0.97;
      return {
        scale,
        x: (box.width - width * scale) / 2,
        y: (box.height - height * scale) / 2,
      };
    },
    [width, height],
  );

  useLayoutEffect(() => {
    if (!holder.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const box = entry.contentRect;
      setSize({ width: box.width, height: box.height });
      setView(fitView(box));
    });
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, [fitView]);

  /** Zooms, and keeps the point under `at` where it is. */
  const zoomAt = (factor: number, at: { x: number; y: number }) =>
    setView((old) => {
      const smallest = fitView(size).scale;
      const scale = Math.min(
        Math.max(old.scale * factor, smallest),
        smallest * MAX_ZOOM,
      );
      if (scale === smallest) return fitView(size);
      const change = scale / old.scale;
      return {
        scale,
        x: at.x - (at.x - old.x) * change,
        y: at.y - (at.y - old.y) * change,
      };
    });

  // ---- Corners ----

  const changeCorners = (next: number[]) => {
    setCorners(next);
    onShapeChange(next.length / 2);
  };

  const finishShape = () => {
    if (corners.length < 6) return;
    onStep({ kind: 'polygon', mode, points: corners });
    changeCorners([]);
  };

  // A half-finished shape belongs to the corner tool only.
  const drawingShape = tool === 'polygon' && compare === null;
  useEffect(() => {
    if (drawingShape) return;
    setCorners([]);
    setPointer(null);
    onShapeChange(0);
  }, [drawingShape, onShapeChange]);

  useImperativeHandle(ref, () => ({
    zoom: (factor) =>
      zoomAt(factor, { x: size.width / 2, y: size.height / 2 }),
    fit: () => setView(fitView(size)),
    finishShape,
    cancelShape: () => changeCorners([]),
  }));

  // ---- Pointer ----

  /** Where the pointer is, as a part of the photo. */
  const position = (): [number, number] | null => {
    const at = layer.current?.getRelativePointerPosition();
    return at ? [at.x / width, at.y / height] : null;
  };

  const showStroke = (points: number[]) => {
    const pixels = toPixels(points, width, height);
    // Konva does not draw a line with one point, so a dot is a line to itself.
    strokeLine.current?.points(
      pixels.length === 2 ? [...pixels, ...pixels] : pixels,
    );
    layer.current?.batchDraw();
  };

  const endStroke = () => {
    if (!stroke.current) return;
    onStep({ kind: 'brush', mode, size: brushSize, points: stroke.current });
    stroke.current = null;
    showStroke([]);
  };

  // The finger or mouse may be released outside the picture.
  useEffect(() => {
    window.addEventListener('pointerup', endStroke);
    window.addEventListener('pointercancel', endStroke);
    return () => {
      window.removeEventListener('pointerup', endStroke);
      window.removeEventListener('pointercancel', endStroke);
    };
  });

  const onPointerDown = (event: Konva.KonvaEventObject<PointerEvent>) => {
    // Only the first finger, and only the main mouse button.
    if (!event.evt.isPrimary || event.evt.button !== 0) return;
    if (compare !== null || tool === 'move') return;
    const at = position();
    if (!at) return;
    if (tool === 'brush') {
      stroke.current = addPoint([], ...at);
      showStroke(stroke.current);
      return;
    }
    const nearStart =
      corners.length >= 6 &&
      Math.hypot(
        (at[0] - corners[0]) * width,
        (at[1] - corners[1]) * height,
      ) *
        view.scale <
        14;
    if (nearStart) finishShape();
    else changeCorners(addPoint(corners, ...at));
  };

  const onPointerMove = (event: Konva.KonvaEventObject<PointerEvent>) => {
    if (!event.evt.isPrimary) return;
    const at = position();
    if (!at) return;
    if (drawingShape) setPointer(at);
    if (tool !== 'brush' || compare !== null) return;
    cursor.current?.visible(event.evt.pointerType !== 'touch');
    cursor.current?.position({ x: at[0] * width, y: at[1] * height });
    if (stroke.current) {
      if (stroke.current.length >= MAX_NUMBERS) {
        // One very long stroke is saved as two.
        const last = stroke.current.slice(-2);
        endStroke();
        stroke.current = last;
      }
      stroke.current = addPoint(stroke.current, ...at);
      showStroke(stroke.current);
    } else {
      layer.current?.batchDraw();
    }
  };

  const px = 1 / view.scale; // One pixel on the screen, however far we are zoomed in.
  const cornerPixels = toPixels(corners, width, height);
  const compareX = (compare ?? 0) * width;

  return (
    <div
      ref={holder}
      className="size-full touch-none overflow-hidden"
      style={{
        cursor:
          compare !== null
            ? 'default'
            : { move: 'grab', polygon: 'crosshair', brush: 'none' }[tool],
      }}
    >
      <Stage
        ref={stage}
        width={size.width}
        height={size.height}
        x={view.x}
        y={view.y}
        scaleX={view.scale}
        scaleY={view.scale}
        draggable={tool === 'move' && compare === null}
        onDragEnd={(e) => {
          // The before/after handle is dragged too, and is not the stage.
          if (e.target === stage.current)
            setView({ ...view, x: e.target.x(), y: e.target.y() });
        }}
        onWheel={(e) => {
          e.evt.preventDefault();
          const at = stage.current?.getPointerPosition();
          if (at) zoomAt(Math.exp(-e.evt.deltaY * 0.0015), at);
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          cursor.current?.visible(false);
          setPointer(null);
          layer.current?.batchDraw();
        }}
        onPointerDblClick={() => drawingShape && finishShape()}
      >
        <Layer ref={layer}>
          <Image image={painted} />

          {compare !== null && (
            <Group clipX={0} clipY={0} clipWidth={compareX} clipHeight={height}>
              <Image image={renderer.photo} />
            </Group>
          )}

          <Line
            ref={strokeLine}
            points={[]}
            stroke={mode === 'add' ? liveColor : '#ffffff'}
            opacity={0.65}
            strokeWidth={brushSize * width}
            lineCap="round"
            lineJoin="round"
            listening={false}
          />

          {drawingShape && corners.length > 0 && (
            <Group listening={false}>
              <Line
                points={
                  pointer
                    ? [
                        ...cornerPixels,
                        pointer[0] * width,
                        pointer[1] * height,
                      ]
                    : cornerPixels
                }
                closed
                fill={mode === 'add' ? `${liveColor}59` : '#ffffff59'}
                stroke={ACCENT}
                strokeWidth={2 * px}
              />
              {corners.map(
                (_, i) =>
                  i % 2 === 0 && (
                    <Circle
                      key={i}
                      x={cornerPixels[i]}
                      y={cornerPixels[i + 1]}
                      radius={(i === 0 ? 8 : 5) * px}
                      fill="#ffffff"
                      stroke={ACCENT}
                      strokeWidth={2 * px}
                    />
                  ),
              )}
            </Group>
          )}

          {tool === 'brush' && compare === null && (
            <Circle
              ref={cursor}
              visible={false}
              radius={(brushSize * width) / 2}
              stroke="#ffffff"
              strokeWidth={2 * px}
              shadowColor="#000000"
              shadowBlur={3}
              shadowOpacity={0.8}
              listening={false}
            />
          )}

          {compare !== null && (
            <>
              <CompareLabel text="Before" x={12 * px} px={px} />
              <CompareLabel text="After" x={width - 66 * px} px={px} />
              <Group
                x={compareX}
                draggable
                onDragMove={(e) => {
                  const x = Math.min(width, Math.max(0, e.target.x()));
                  e.target.position({ x, y: 0 });
                  onCompare(x / width);
                }}
              >
                {/* Wider than it looks, so it is easy to grab with a finger. */}
                <Rect x={-24 * px} width={48 * px} height={height} />
                <Rect x={-1.5 * px} width={3 * px} height={height} fill="#fff" />
                <Circle
                  y={height / 2}
                  radius={20 * px}
                  fill="#ffffff"
                  shadowBlur={10}
                  shadowOpacity={0.3}
                />
                <Line
                  y={height / 2}
                  points={[-4, -6, -10, 0, -4, 6].map((n) => n * px)}
                  stroke={ACCENT}
                  strokeWidth={2.5 * px}
                />
                <Line
                  y={height / 2}
                  points={[4, -6, 10, 0, 4, 6].map((n) => n * px)}
                  stroke={ACCENT}
                  strokeWidth={2.5 * px}
                />
              </Group>
            </>
          )}
        </Layer>
      </Stage>
    </div>
  );
}

const CompareLabel = ({
  text,
  x,
  px,
}: {
  text: string;
  x: number;
  px: number;
}) => (
  <Label x={x} y={12 * px} listening={false}>
    <Tag fill="#17111f" opacity={0.7} cornerRadius={6 * px} />
    <Text
      text={text}
      fill="#ffffff"
      padding={6 * px}
      fontSize={13 * px}
      fontFamily="Inter Variable, sans-serif"
    />
  </Label>
);
