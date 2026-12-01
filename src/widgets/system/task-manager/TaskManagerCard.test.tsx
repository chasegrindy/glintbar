import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TaskTable } from "./TaskManagerCard";

afterEach(cleanup);
it("lists protected processes without suggesting they use zero resources", () => {
  render(<TaskTable state={{ error: undefined, refresh: vi.fn(), data: { at: 1, rows: [
    { group: "system", pid: 14, name: "Protected", exe: "system.exe", cpu: null, memory: null },
    { group: "editor", pid: 19, name: "Editor", exe: "edit.exe", cpu: 2, memory: 1024 },
  ] } }} />);
  fireEvent.click(screen.getByRole("radio", { name: "Processes" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Search processes" }), { target: { value: "14" } });
  const row = screen.getByText("Protected").closest("tr")!;
  expect(within(row).getByLabelText("CPU unavailable").textContent).toBe("–");
  expect(within(row).getByLabelText("Memory unavailable").textContent).toBe("–");
  expect(screen.queryByText("Editor")).toBeNull();
});
