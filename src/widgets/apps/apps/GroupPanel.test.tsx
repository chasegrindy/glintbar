import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { SAMPLE_APPS } from "../shared/sample";
import type { PinGroup } from "../types";
import { GroupPanel } from "./GroupPanel";

const [first, second, third] = SAMPLE_APPS;
const initial: PinGroup = { kind: "group", id: "group:test", name: "Tools", items: [first, second] };
const onSave = vi.fn();
function Harness() {
  const [group, setGroup] = useState(initial);
  return <GroupPanel group={group} windows={[]} anchor={{ left: 100, width: 40 }}
    m={{ height: 40, slot: 40, icon: 25, gap: 0, pad: 0 }} style="cards" isSample
    onRename={(name) => setGroup({ ...group, name })} onUngroup={() => {}} onStack={() => {}}
    onChange={(edit: (group: PinGroup) => PinGroup) => { const next = edit(group); onSave(next); setGroup(next); }} />;
}
afterEach(() => { cleanup(); onSave.mockClear(); });

it("adds an app, changes the group icon, and removes members without deleting the group", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "Edit group" }));
  fireEvent.change(screen.getByLabelText("Group icon"), { target: { value: "folder" } });
  fireEvent.click(screen.getByRole("button", { name: "Add item" }));
  fireEvent.click(screen.getByRole("button", { name: third.name }));
  for (const e of [...initial.items, third]) fireEvent.click(screen.getByRole("button", { name: `Remove ${e.name}` }));
  expect(onSave).toHaveBeenLastCalledWith({ ...initial, icon: "folder", items: [] });
});

it("reorders members by keyboard controls and drag-and-drop", () => {
  render(<Harness />);
  fireEvent.click(screen.getByRole("button", { name: "Edit group" }));
  fireEvent.click(screen.getByRole("button", { name: `Move ${second.name} up` }));
  expect(onSave).toHaveBeenLastCalledWith({ ...initial, items: [second, first] });
  const rows = within(screen.getByRole("list", { name: "Group items" })).getAllByRole("listitem");
  const dataTransfer = { setData: vi.fn(), effectAllowed: "", dropEffect: "" };
  fireEvent.dragStart(rows[0], { dataTransfer });
  fireEvent.dragOver(rows[1], { dataTransfer });
  fireEvent.drop(rows[1], { dataTransfer });
  expect(onSave).toHaveBeenLastCalledWith(initial);
});
