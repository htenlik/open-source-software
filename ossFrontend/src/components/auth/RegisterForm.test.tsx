import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { RegisterForm } from "./RegisterForm";

describe("RegisterForm", () => {
  it("shows validation when passwords do not match", async () => {
    const onRegister = vi.fn();
    const user = userEvent.setup();

    render(<RegisterForm onRegister={onRegister} onSwitchToLogin={vi.fn()} />);

    await user.type(screen.getByLabelText(/full name/i), "Demo User");
    await user.type(screen.getByLabelText(/email/i), "demo@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "secret123");
    await user.type(screen.getByLabelText(/confirm password/i), "different123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    expect(onRegister).not.toHaveBeenCalled();
  });

  it("submits valid form values", async () => {
    const onRegister = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(<RegisterForm onRegister={onRegister} onSwitchToLogin={vi.fn()} />);

    await user.type(screen.getByLabelText(/full name/i), "Demo User");
    await user.type(screen.getByLabelText(/email/i), "demo@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "secret123");
    await user.type(screen.getByLabelText(/confirm password/i), "secret123");
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(onRegister).toHaveBeenCalledWith("demo@example.com", "secret123", "Demo User", "User");
  });
});
