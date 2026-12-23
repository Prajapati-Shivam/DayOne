import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("foundation landing page", () => {
  it("renders the DayOne introduction and navigation", () => {
    render(<Home />);
    expect(
      screen.getByRole("heading", {
        name: /try the work before you choose the path/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /find your first day/i }),
    ).toHaveAttribute("href", "#professions");
    expect(
      screen.getByRole("region", {
        name: "Professions available in the full experience",
      }),
    ).toHaveTextContent("Architect");
  });
});
