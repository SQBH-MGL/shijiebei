import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("World Cup dashboard", () => {
  it("renders the primary dashboard sections in Chinese", async () => {
    render(<App />);

    expect(await screen.findByRole("heading", { name: /2026 世界杯实时比分看板/ })).toBeInTheDocument();
    expect(screen.getByText("演示数据")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "全部小组" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "今日焦点" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "小组积分" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "最佳第三名" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "32强晋级名单" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "淘汰赛路径" })).toBeInTheDocument();

    const qualifiers = screen.getByTestId("qualifier-grid");
    expect(within(qualifiers).getAllByText(/组第|最佳第三/)).toHaveLength(32);
  });
});
