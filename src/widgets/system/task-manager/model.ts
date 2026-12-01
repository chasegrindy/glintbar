/** Read-only snapshot from the same Windows sampler that powers Top CPU and Top RAM. */
export interface ProcessUsage {
  pid: number;
  group: string;
  name: string;
  exe: string;
  cpu: number | null;
  memory: number | null;
}

export interface ProcessSnapshot {
  at: number;
  rows: ProcessUsage[];
}

export type View = "apps" | "processes";
export type Sort = "cpu" | "memory" | "name";

interface Row {
  id: string;
  name: string;
  exe: string;
  pid?: number;
  cpu: number | null;
  memory: number | null;
  count: number;
}

const sum = (a: number | null, b: number | null) => a === null || b === null ? null : a + b;

export function processTable(processes: ProcessUsage[], view: View, query: string, sort: Sort): Row[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = (r: ProcessUsage) => {
    const search = `${r.name} ${r.exe} ${r.pid}`.toLowerCase();
    return terms.every((term) => search.includes(term));
  };
  let rows: Row[];
  if (view === "apps") {
    const groups = new Map<string, { row: Row; matched: boolean }>();
    for (const r of processes) {
      const existing = groups.get(r.group);
      if (!existing) groups.set(r.group, { matched: matches(r), row: { id: r.group, name: r.name, exe: r.exe, cpu: r.cpu, memory: r.memory, count: 1 } });
      else {
        existing.matched ||= matches(r);
        existing.row.count++;
        existing.row.cpu = sum(existing.row.cpu, r.cpu);
        existing.row.memory = sum(existing.row.memory, r.memory);
      }
    }
    rows = Array.from(groups.values()).filter((r) => r.matched).map((r) => r.row);
  } else {
    rows = processes.filter(matches).map((r) => ({ ...r, id: String(r.pid), count: 1 }));
  }
  return rows.sort((a, b) => {
    const delta = sort === "name" ? 0 : (b[sort] ?? -1) - (a[sort] ?? -1);
    return delta || a.name.localeCompare(b.name) || (a.pid ?? 0) - (b.pid ?? 0) || a.id.localeCompare(b.id);
  });
}
