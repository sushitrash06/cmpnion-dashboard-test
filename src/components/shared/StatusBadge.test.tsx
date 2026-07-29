import { expect, test, describe } from "bun:test";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge Component", () => {
  test("renders correctly with given config", () => {
    const config = {
      label: "Pending",
      className: "bg-yellow-100 text-yellow-800",
      icon: null
    };

    render(<StatusBadge config={config} />);
    
    const badge = screen.getByText("Pending");
    expect(badge).toBeTruthy();
    expect(badge.className).toContain("bg-yellow-100");
    expect(badge.className).toContain("text-yellow-800");
  });
});
