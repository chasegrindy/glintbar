import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Ungroup, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Anchor } from "../../../dock/ui";
import { Button, TextInput } from "../../../ui";
import { activate } from "../shared/actions";
import { AppIcon } from "../shared/AppIcon";
import { AppPicker } from "../shared/AppPicker";
import { addGroupItems, buildDockApps, movePin, type DockApp } from "../shared/grouping";
import { closePopup, FloatingPanel } from "../shared/popups";
import type { PinGroup, WindowInfo } from "../types";
import { AppVisual } from "./AppVisual";
import type { AppStyle, Metrics } from "./config";
import { GROUP_ICONS } from "./groupIcons";

export function GroupPanel({ group, windows, anchor, m, style, onRename, onChange, onUngroup, onStack, keepOpenOn, isSample }: {
  group: PinGroup;
  windows: WindowInfo[];
  anchor: Anchor;
  m: Metrics;
  style: AppStyle;
  onRename: (name: string) => void;
  onChange: (edit: (group: PinGroup) => PinGroup) => void;
  onUngroup: () => void;
  onStack: (app: DockApp) => void;
  keepOpenOn?: () => Element | null;
  isSample?: boolean;
}) {
  const [name, setName] = useState(group.name);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const dragged = useRef<string | null>(null);
  const apps = buildDockApps(group.items, windows, { showRunning: false });
  const cell = Math.max(40, Math.min(56, Math.round(m.height * 1.05)));
  const gm: Metrics = { height: cell, slot: cell, icon: Math.round(cell * 0.66), gap: 6, pad: 0 };
  const cols = Math.min(4, Math.max(2, apps.length));
  const move = (itemId: string, targetId: string) => onChange((g) => {
    const from = g.items.findIndex((e) => e.id === itemId);
    const to = g.items.findIndex((e) => e.id === targetId);
    if (from < 0 || to < 0 || from === to) return g;
    return { ...g, items: movePin(g.items, from, to) };
  });
  const selected = group.icon;
  const icon = selected && (Object.hasOwn(GROUP_ICONS, selected) || group.items.some((e) => `entry:${e.id}` === selected)) ? selected : "";
  return (
    <FloatingPanel id="apps-group" anchor={anchor} width={editing ? 350 : cols * (cell + 26) + 28} keepOpenOn={keepOpenOn} className="p-3">
      <div className="g-scroll-y min-h-0 overflow-y-auto">
        <TextInput value={name} aria-label="Group name" maxLength={80}
          className="mb-2.5 h-7 border-transparent bg-transparent text-center text-[13.5px] font-semibold"
          onChange={(e) => setName(e.target.value)} onBlur={() => {
            const next = name.trim() || "Apps";
            setName(next);
            if (next !== group.name) onRename(next);
          }} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
        {editing ? <>
          <label className="flex items-center justify-between gap-2 pb-2 text-[12px] text-dim">
            Group icon
            <select className="max-w-[65%] rounded-md border border-line bg-input px-2 py-1 text-fg" value={icon}
              onChange={(e) => { const selected = (e.currentTarget.value || undefined) as PinGroup["icon"]; onChange((g) => ({ ...g, icon: selected })); }}>
              <option value="">App mosaic</option>
              {Object.entries(GROUP_ICONS).map(([id, option]) => <option key={id} value={id}>{option.label}</option>)}
              {group.items.map((e) => <option key={e.id} value={`entry:${e.id}`}>{e.name}</option>)}
            </select>
          </label>
          <ul aria-label="Group items" className="mb-2">
            {group.items.map((e, i) => <li key={e.id} draggable className="flex cursor-grab items-center gap-1.5 rounded-md px-1 py-1 text-[12px] hover:bg-hover"
              onDragStart={(ev) => { dragged.current = e.id; ev.dataTransfer.setData("application/x-glintbar-group-item", e.id); ev.dataTransfer.effectAllowed = "move"; }}
              onDragEnd={() => { dragged.current = null; }}
              onDragOver={(ev) => { if (dragged.current) { ev.preventDefault(); ev.dataTransfer.dropEffect = "move"; } }}
              onDrop={(ev) => { if (!dragged.current) return; ev.preventDefault(); move(dragged.current, e.id); dragged.current = null; }}>
              <GripVertical size={13} className="shrink-0 text-faint" aria-hidden />
              <AppIcon source={e.icon} name={e.name} kind={e.kind} size={20} />
              <span className="min-w-0 flex-1 truncate" title={e.name}>{e.name}</span>
              <Button size="sm" variant="ghost" icon={ArrowUp} aria-label={`Move ${e.name} up`} disabled={i === 0} onClick={() => move(e.id, group.items[i - 1].id)} />
              <Button size="sm" variant="ghost" icon={ArrowDown} aria-label={`Move ${e.name} down`} disabled={i === group.items.length - 1} onClick={() => move(e.id, group.items[i + 1].id)} />
              <Button size="sm" variant="ghost" icon={X} aria-label={`Remove ${e.name}`} onClick={() => onChange((g) => ({ ...g,
                icon: g.icon === `entry:${e.id}` ? undefined : g.icon, items: g.items.filter((item) => item.id !== e.id),
              }))} />
            </li>)}
          </ul>
          {adding && <AppPicker isSample={isSample} exclude={(e) => group.items.some((item) => item.id === e.id)} maxHeight={140} onPick={(e) => {
            onChange((g) => addGroupItems(g, [e]));
            setAdding(false);
          }} />}
          <div className="mt-2 flex flex-wrap gap-1">
            <Button size="sm" icon={Plus} onClick={() => setAdding((v) => !v)}>{adding ? "Close picker" : "Add item"}</Button>
            <Button size="sm" variant="ghost" icon={Ungroup} onClick={() => { closePopup(); onUngroup(); }}>Ungroup</Button>
          </div>
        </> : <>
          {!apps.length && <p className="py-2 text-center text-[12px] text-dim">No items yet. Edit the group or drop shortcuts onto its dock icon.</p>}
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, ["--g-radius-tile" as string]: `${Math.round(cell * 0.27)}px` }}>
            {apps.map((a) => <button key={a.key} type="button" className="g-press flex flex-col items-center gap-1 rounded-lg py-1 hover:bg-hover" onClick={() => {
              if (activate(a) === "stack") onStack(a);
              closePopup();
            }}>
              <AppVisual app={a} m={gm} style={style} />
              <span className="w-full truncate px-0.5 text-center text-[11px] text-fg">{a.name}</span>
            </button>)}
          </div>
        </>}
      </div>
      <div className="mt-2.5 flex shrink-0 justify-center">
        <Button size="sm" variant="ghost" icon={Pencil} onClick={() => { setEditing((v) => !v); setAdding(false); }}>{editing ? "Done" : "Edit group"}</Button>
      </div>
    </FloatingPanel>
  );
}
