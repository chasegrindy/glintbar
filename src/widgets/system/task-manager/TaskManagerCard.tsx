import { Activity } from "lucide-react";
import { useMemo, useState } from "react";
import type { CardProps } from "../../../core/widget";
import { call, useService, useTopic, type ServiceState } from "../../../core/backend";
import { Button, CardFrame, EmptyState, ErrorState, Segmented, TextInput } from "../../../ui";
import type { CpuSample } from "../cpu/types";
import { mem } from "../shared/format";
import { useMemory, useProcs } from "../shared/hooks";
import { processTable, type ProcessSnapshot, type Sort, type View } from "./model";

const percent = (n: number | null | undefined) => n == null ? "–" : `${n.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;
const PAGE = 80;

export function TaskManagerCard(_: CardProps) {
  const pulse = useProcs();
  const state = useService<ProcessSnapshot | null>("system", "process_details", { revision: pulse?.at }, { enabled: !!pulse });
  const cpu = useTopic<CpuSample>("system", "cpu");
  const ram = useMemory();
  const [openError, setOpenError] = useState(false);
  return (
    <CardFrame title="Mini Task Manager" icon={Activity} subtitle={`CPU ${percent(cpu?.usage)} · RAM ${percent(ram?.usage)}`}
      footer={<div className="space-y-1">
        <Button size="sm" icon={Activity} onClick={() => {
          setOpenError(false);
          call("shell", "open", { target: "taskmgr.exe" }).catch(() => setOpenError(true));
        }}>Open Windows Task Manager</Button>
        {openError && <p role="alert" className="text-[12px] text-bad">Could not open Windows Task Manager.</p>}
      </div>}>
      <TaskTable state={state} />
    </CardFrame>
  );
}

export function TaskTable({ state }: { state: Pick<ServiceState<ProcessSnapshot | null>, "data" | "error" | "refresh"> }) {
  const [view, setView] = useState<View>("apps");
  const [sort, setSort] = useState<Sort>("cpu");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const rows = useMemo(() => processTable(state.data?.rows ?? [], view, query, sort), [state.data, view, query, sort]);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<View> value={view} onChange={(v) => { setView(v); setLimit(PAGE); }} options={[
          { value: "apps", label: "Apps" }, { value: "processes", label: "Processes" },
        ]} />
        <label className="flex items-center gap-1.5 text-[12px] text-dim">Sort by
          <select className="rounded-md border border-line bg-input px-2 py-1 text-fg" value={sort}
            onChange={(e) => { setSort(e.target.value as Sort); setLimit(PAGE); }}>
            <option value="cpu">CPU</option><option value="memory">Memory</option><option value="name">Name</option>
          </select>
        </label>
      </div>
      <TextInput aria-label="Search processes" placeholder="Name, executable or PID…" value={query}
        onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }} />
      {state.error && <ErrorState message={state.data ? "Refresh failed. Showing the last snapshot." : "Could not read Windows processes."} onRetry={state.refresh} />}
      {!state.data && !state.error && <EmptyState title="Measuring processes…" message="Waiting for the shared Windows sampler." />}
      {state.data && <>
        <p className="text-[11px] text-dim">{state.data.rows.length} processes · A dash means not yet measured or unavailable.</p>
        {!rows.length ? <EmptyState title={query.trim() ? "No matching processes" : "No processes reported"} /> :
          <div className="g-scroll-y max-h-60 overflow-y-auto">
            <table className="w-full table-fixed text-[12px]">
              {/* Strip alpha from the theme's card color so rows can't bleed through the sticky header. */}
              <thead className="sticky top-0 z-10 text-dim" style={{ backgroundColor: "rgb(from var(--g-card) r g b / 1)" }}><tr>
                <th scope="col" className="text-left font-medium">{view === "apps" ? "App" : "Process"}</th>
                <th scope="col" className="w-[18%] text-right font-medium">CPU</th>
                <th scope="col" className="w-[24%] pr-1 text-right font-medium">RAM</th>
              </tr></thead>
              <tbody>{rows.slice(0, limit).map((row) => <tr key={row.id} className="border-t border-card-line text-fg">
                <td className="py-1 pr-1"><div className="truncate" title={row.name}>{row.name}</div>
                  <div className="truncate text-[10px] text-dim">{row.pid === undefined ? `${row.count} · ${row.exe}` : `${row.pid} · ${row.exe}`}</div>
                </td>
                <td className="text-right tabular-nums" aria-label={row.cpu === null ? "CPU unavailable" : undefined}>{percent(row.cpu)}</td>
                <td className="pr-1 text-right tabular-nums" aria-label={row.memory === null ? "Memory unavailable" : undefined}>{row.memory === null ? "–" : mem(row.memory)}</td>
              </tr>)}</tbody>
            </table>
            {rows.length > limit && <Button size="sm" className="mt-2" onClick={() => setLimit((n) => n + PAGE)}>Show more ({rows.length - limit})</Button>}
          </div>}
      </>}
    </div>
  );
}
