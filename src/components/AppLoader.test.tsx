import { render, screen } from "@testing-library/react";
import AppLoader from "./AppLoader";

test("renders the branded full-screen power loader", () => {
  render(<AppLoader label="Loading Gaurav Sales" variant="screen" />);

  const loader = screen.getByRole("status", { name: "Loading Gaurav Sales" });
  expect(loader).toHaveClass("gs-app-loader-screen");
  expect(loader.querySelector(".gs-loader-message")).not.toBeInTheDocument();
  expect(
    loader.querySelector(".gs-loader-power-icon svg"),
  ).toBeInTheDocument();
  expect(loader.querySelector(".gs-loader-logo img")).toBeInTheDocument();
});
