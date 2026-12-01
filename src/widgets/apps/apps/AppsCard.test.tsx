import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AppsCard } from "./AppsCard";

afterEach(cleanup);

it("creates an independently editable group without replacing previously pinned items", () => {
  const existing = { kind: "group", id: "group:existing", name: "Tools", items: [] } as const;
  const setConfig = vi.fn();
  render(<AppsCard instanceId="apps" config={{ pins: [{ ...existing, items: [] }], showStart: true, showRunning: true }}
    isSample={false} close={() => {}} setConfig={setConfig} />);
  fireEvent.click(screen.getByRole("button", { name: "New group" }));
  expect(setConfig).toHaveBeenCalledWith({ pins: [existing, { kind: "group", id: expect.stringMatching(/^group:/), name: "New group", items: [] }] });
  expect(setConfig.mock.calls[0][0].pins[1].id).not.toBe(existing.id);
});
