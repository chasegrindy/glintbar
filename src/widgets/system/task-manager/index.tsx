import { Activity } from "lucide-react";
import { defineWidget, lazyPart, type TileProps } from "../../../core/widget";
import { TileFrame } from "../../../ui";
import { fs } from "../shared/format";
import { useProcs } from "../shared/hooks";

function TaskTile({ size }: TileProps) {
  const count = useProcs()?.processCount;
  return <TileFrame className="justify-center gap-[calc(var(--tile-h)*0.12)]" title={count === undefined ? "Mini Task Manager" : `${count} processes`}>
    <Activity size={Math.round(size * 0.39)} className="shrink-0 text-accent" />
    <span className="font-semibold tabular-nums text-fg" style={{ fontSize: fs(size, 0.27, 9) }}>{count ?? "–"}</span>
  </TileFrame>;
}

export default defineWidget({
  id: "system.task-manager", name: "Mini Task Manager", category: "System", icon: Activity,
  description: "See overall CPU and RAM, and browse apps or individual Windows processes.",
  keywords: ["processes", "apps", "pid", "cpu", "memory"], size: "m", Tile: TaskTile,
  Card: lazyPart(() => import("./TaskManagerCard").then((m) => m.TaskManagerCard)), cardSize: { width: 390 },
});
