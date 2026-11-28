import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bug,
  Carrot,
  CircleDot,
  DoorClosed,
  DoorOpen,
  KeyRound,
  Star,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import type {
  Dir,
  Entity,
  GameLevel,
  MazeLayout,
  Point,
  Snapshot,
} from '../types';
import { KEY_BIT } from '../types';
import { isDoorOpen, isGateOpen, obstaclePos } from '../engine/helpers';

const KEY_COLOR_CLASS: Record<string, string> = {
  gold: 'text-amber-500',
  silver: 'text-slate-400',
  bronze: 'text-orange-700',
};

function cellStyle(layout: MazeLayout, pos: Point): CSSProperties {
  return {
    left: layout.ox + pos.x * layout.cell,
    top: layout.oy + pos.y * layout.cell,
    width: layout.cell,
    height: layout.cell,
  };
}

function OneWayIcon({ dir, size }: { dir: Dir; size: number }) {
  const props = { size, strokeWidth: 2.5 as const, className: 'text-sky-700' };
  if (dir === 'N') return <ArrowUp {...props} />;
  if (dir === 'S') return <ArrowDown {...props} />;
  if (dir === 'E') return <ArrowRight {...props} />;
  return <ArrowLeft {...props} />;
}

interface Props {
  level: GameLevel;
  snap: Snapshot;
  layout: MazeLayout;
  hintPath: Point[];
}

export function Sprites({ level, snap, layout, hintPath }: Props) {
  const iconSize = Math.max(12, layout.cell * 0.55);

  return (
    <div className="pointer-events-none absolute inset-0 z-[2]">
      {/* Hint trail */}
      {hintPath.map((p, i) => (
        <div
          key={`hint-${p.x}-${p.y}-${i}`}
          className="absolute flex items-center justify-center animate-[hintPulse_1s_ease-in-out_infinite]"
          style={cellStyle(layout, p)}
        >
          <span
            className="rounded-full bg-sky-400/55 shadow-[0_0_8px_rgb(56_189_248/0.7)]"
            style={{
              width: layout.cell * 0.35,
              height: layout.cell * 0.35,
              opacity: 1 - i * 0.25,
            }}
          />
        </div>
      ))}

      {/* Tile overlays drawn as icons for switch / one-way (fragile & slippery are canvas) */}
      {level.tiles.map((row, y) =>
        row.map((tile, x) => {
          if (tile.kind === 'oneWay' && tile.dir) {
            return (
              <div
                key={`ow-${x}-${y}`}
                className="absolute flex items-center justify-center opacity-80"
                style={cellStyle(layout, { x, y })}
              >
                <OneWayIcon dir={tile.dir} size={iconSize * 0.7} />
              </div>
            );
          }
          if (tile.kind === 'switch' && tile.switchId !== undefined) {
            const on = (snap.switches & (1 << tile.switchId)) !== 0;
            return (
              <div
                key={`sw-${x}-${y}`}
                className="absolute flex items-center justify-center"
                style={cellStyle(layout, { x, y })}
              >
                {on ? (
                  <ToggleRight size={iconSize * 0.7} className="text-leaf" strokeWidth={2} />
                ) : (
                  <ToggleLeft size={iconSize * 0.7} className="text-ink-mute" strokeWidth={2} />
                )}
              </div>
            );
          }
          return null;
        }),
      )}

      {level.entities.map((e, idx) => (
        <EntitySprite
          key={idx}
          entity={e}
          snap={snap}
          layout={layout}
          iconSize={iconSize}
          allEntities={level.entities}
        />
      ))}
    </div>
  );
}

function EntitySprite({
  entity,
  snap,
  layout,
  iconSize,
  allEntities,
}: {
  entity: Entity;
  snap: Snapshot;
  layout: MazeLayout;
  iconSize: number;
  allEntities: Entity[];
}) {
  if (entity.kind === 'star') {
    if (snap.collectedStars & (1 << entity.id)) return null;
    return (
      <div
        className="absolute z-[2] flex items-center justify-center animate-[bob_1.6s_ease-in-out_infinite]"
        style={cellStyle(layout, entity.pos)}
      >
        <Star size={iconSize} className="fill-[#e6a817] text-[#e6a817]" strokeWidth={2} />
      </div>
    );
  }

  if (entity.kind === 'key') {
    if (snap.keys & KEY_BIT[entity.color] || snap.openedDoors & KEY_BIT[entity.color]) {
      return null;
    }
    return (
      <div
        className="absolute z-[2] flex items-center justify-center animate-[bob_1.8s_ease-in-out_infinite]"
        style={cellStyle(layout, entity.pos)}
      >
        <KeyRound
          size={iconSize}
          className={KEY_COLOR_CLASS[entity.color]}
          strokeWidth={2}
        />
      </div>
    );
  }

  if (entity.kind === 'door') {
    const open = isDoorOpen(entity, snap);
    return (
      <div
        className="absolute z-[2] flex items-center justify-center"
        style={cellStyle(layout, entity.pos)}
      >
        {open ? (
          <DoorOpen size={iconSize} className="text-leaf-soft opacity-50" strokeWidth={2} />
        ) : (
          <DoorClosed
            size={iconSize}
            className={KEY_COLOR_CLASS[entity.color]}
            strokeWidth={2}
          />
        )}
      </div>
    );
  }

  if (entity.kind === 'portal') {
    return (
      <div
        className="absolute z-[2] flex items-center justify-center animate-[portalSpin_3s_linear_infinite]"
        style={cellStyle(layout, entity.pos)}
      >
        <CircleDot size={iconSize} className="text-violet-500" strokeWidth={2} />
      </div>
    );
  }

  if (entity.kind === 'gate') {
    const open = isGateOpen(entity, snap.switches);
    return (
      <div
        className="absolute z-[2] flex items-center justify-center"
        style={cellStyle(layout, entity.pos)}
      >
        {open ? (
          <DoorOpen size={iconSize * 0.9} className="text-leaf opacity-40" strokeWidth={2} />
        ) : (
          <DoorClosed size={iconSize * 0.9} className="text-coral" strokeWidth={2} />
        )}
      </div>
    );
  }

  if (entity.kind === 'goldenCarrot') {
    if (snap.golden) return null;
    return (
      <div
        className="absolute z-[2] flex items-center justify-center animate-[bob_1.4s_ease-in-out_infinite]"
        style={cellStyle(layout, entity.pos)}
      >
        <Carrot size={iconSize} className="text-amber-400 drop-shadow-[0_0_6px_rgb(251_191_36/0.8)]" strokeWidth={2} />
      </div>
    );
  }

  if (entity.kind === 'obstacle') {
    const pos = obstaclePos(entity, snap.t);
    return (
      <div
        className="absolute z-[2] flex items-center justify-center transition-[left,top] duration-180"
        style={{
          ...cellStyle(layout, pos),
          transitionDuration: '180ms',
        }}
      >
        <Bug size={iconSize} className="text-coral" strokeWidth={2} />
      </div>
    );
  }

  void allEntities;
  return null;
}
