import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";
import { setAppTimeZone } from "@/lib/time-zone";
import { renderWithProviders } from "@/test/test-utils";
import { DateTimePicker } from "./date-time-picker";

afterEach(() => localStorage.clear());

it.each([
  ["00:05", "12", "AM", "PM", "12:30"],
  ["12:05", "12", "PM", "AM", "00:30"],
  ["23:05", "11", "PM", "AM", "11:30"],
])("edita %s con el reloj de 12 h elegido", async (time, hour, period, next, result) => {
  localStorage.setItem("gtm_clock", "12");
  const user = userEvent.setup();
  const change = vi.fn();
  renderWithProviders(<DateTimePicker mode="datetime" id="test" value={`2028-02-29T${time}`} onChange={change} />);
  await user.click(screen.getByRole("button"));
  expect(screen.queryByRole("radio", { name: "24 h" })).not.toBeInTheDocument();
  expect(screen.getByLabelText("Horas")).toHaveValue(hour);
  expect(screen.getByRole("radio", { name: period })).toBeChecked();
  await user.click(screen.getByRole("radio", { name: next }));
  await user.click(screen.getByRole("button", { name: "30 min" }));
  await user.click(screen.getByRole("button", { name: "Aplicar" }));
  expect(change).toHaveBeenCalledWith(`2028-02-29T${result}`);
});

it("no admite una hora que se salta el cambio de horario", async () => {
  setAppTimeZone("Europe/Madrid");
  const user = userEvent.setup();
  renderWithProviders(<DateTimePicker mode="datetime" id="test" value="2027-03-28T01:30" onChange={vi.fn()} />);
  await user.click(screen.getByRole("button"));
  setAppTimeZone("Europe/Madrid");
  await user.click(screen.getByRole("button", { name: "+1 Horas" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Esa hora no existe ese día");
  expect(screen.getByRole("button", { name: "Aplicar" })).toBeDisabled();
  setAppTimeZone(null);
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
