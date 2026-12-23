import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";
import { renderWithProviders } from "@/test/test-utils";
import { DateTimePicker } from "./date-time-picker";

it.each([
  ["00:05", "12", "AM", "PM", "12:30"],
  ["12:05", "12", "PM", "AM", "00:30"],
  ["23:05", "11", "PM", "AM", "11:30"],
])("cambia el formato de %s sin alterar el instante", async (time, hour, period, next, result) => {
  const user = userEvent.setup();
  const change = vi.fn();
  renderWithProviders(<DateTimePicker mode="datetime" id="test" value={`2028-02-29T${time}`} onChange={change} />);
  await user.click(screen.getByRole("button"));
  await user.click(screen.getByRole("radio", { name: "12 h" }));
  expect(screen.getByLabelText("Horas")).toHaveValue(hour);
  expect(screen.getByRole("radio", { name: period })).toBeChecked();
  await user.click(screen.getByRole("radio", { name: next }));
  await user.click(screen.getByRole("button", { name: "30 min" }));
  await user.click(screen.getByRole("radio", { name: "24 h" }));
  expect(screen.getByLabelText("Horas")).toHaveValue(result.slice(0, 2));
  await user.click(screen.getByRole("radio", { name: "12 h" }));
  await user.click(screen.getByRole("button", { name: "Aplicar" }));
  expect(change).toHaveBeenCalledWith(`2028-02-29T${result}`);
});

describe("solo momentos futuros", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: new Date(2028, 1, 15, 14, 20) }));
  afterEach(() => vi.useRealTimers());

  it("propone la próxima hora y bloquea días, meses y horas pasados", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    renderWithProviders(<DateTimePicker future mode="datetime" id="test" onChange={change} />);
    await user.click(screen.getByRole("button"));
    expect(screen.getByLabelText("Horas")).toHaveValue("15");
    expect(screen.getByRole("button", { name: "Mes anterior" })).toBeDisabled();
    expect(screen.getByRole("button", { name: /14 de febrero de 2028/ })).toBeDisabled();
    const today = screen.getByRole("button", { name: /martes, 15 de febrero de 2028/ });
    today.focus();
    await user.keyboard("{ArrowLeft}");
    expect(today).toHaveAttribute("aria-pressed", "true");

    const apply = screen.getByRole("button", { name: "Aplicar" });
    await user.clear(screen.getByLabelText("Horas"));
    await user.type(screen.getByLabelText("Horas"), "14");
    expect(screen.getByRole("alert")).toHaveTextContent("Ese momento ya pasó");
    expect(apply).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "30 min" }));
    await user.click(apply);
    expect(change).toHaveBeenCalledWith("2028-02-15T14:30");
  });
});
