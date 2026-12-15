import { expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import Preview from "./preview";

it("filters the sample inventory by room without case or surrounding whitespace", () => {
  render(<Preview />);
  fireEvent.click(screen.getByText("View items"));
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "  KITCHEN " },
  });
  expect(screen.getAllByRole("listitem")).toHaveLength(1);
  expect(screen.getByText("Refrigerator")).toBeTruthy();
});
