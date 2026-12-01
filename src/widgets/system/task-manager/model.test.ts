import { expect, it } from "vitest";
import { processTable } from "./model";
import type { ProcessUsage } from "./model";

const rows: ProcessUsage[] = [
  { pid: 40, group: "a", name: "Editor", exe: "edit.exe", cpu: 1, memory: 12 },
  { pid: 42, group: "a", name: "Editor", exe: "edit.exe", cpu: 2, memory: 14 },
  { pid: 81, group: "b", name: "Editor", exe: "edit.exe", cpu: null, memory: null },
  { pid: 92, group: "c", name: "Browser", exe: "web.exe", cpu: 0, memory: 32 },
];
it("groups by executable identity rather than label and does not invent protected metrics", () => {
  expect(processTable(rows, "apps", "", "memory").map(({ id, count, cpu, memory }) => [id, count, cpu, memory])).toEqual([
    ["c", 1, 0, 32], ["a", 2, 3, 26], ["b", 1, null, null],
  ]);
});
it("filters by PID and keeps unknown metrics after measured values", () => {
  expect(processTable(rows, "processes", "42", "cpu").map((r) => r.pid)).toEqual([42]);
  expect(processTable(rows, "processes", "EDIT", "cpu").map((r) => r.pid)).toEqual([42, 40, 81]);
});
it("keeps partial group metrics unavailable and finds a group by a child PID", () => {
  const partial = { ...rows[2], group: "a" };
  expect(processTable([rows[0], partial], "apps", "81", "cpu")[0]).toMatchObject({ id: "a", count: 2, cpu: null, memory: null });
});
