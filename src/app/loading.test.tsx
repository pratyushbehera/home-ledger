import { expect, it } from "vitest";
import { render, within } from "@testing-library/react";
import Home from "./home/loading";
import Passport from "./items/[id]/loading";

it.each([Home, Passport])(
  "keeps the main landmark and heading during navigation",
  (Loading) => {
    const { container } = render(<Loading />);
    const main = within(within(container).getByRole("main"));
    expect(main.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(main.getByRole("status").textContent).toContain("Opening");
  },
);
