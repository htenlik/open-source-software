import { render, screen } from "@testing-library/react";
import { ProtectedRoute } from "./ProtectedRoute";

describe("ProtectedRoute", () => {
  it("renders children when authenticated", () => {
    render(
      <ProtectedRoute isAuthenticated fallback={<div>Login required</div>}>
        <div>Protected workspace</div>
      </ProtectedRoute>
    );

    expect(screen.getByText("Protected workspace")).toBeInTheDocument();
    expect(screen.queryByText("Login required")).not.toBeInTheDocument();
  });

  it("renders fallback when logged out", () => {
    render(
      <ProtectedRoute isAuthenticated={false} fallback={<div>Login required</div>}>
        <div>Protected workspace</div>
      </ProtectedRoute>
    );

    expect(screen.getByText("Login required")).toBeInTheDocument();
    expect(screen.queryByText("Protected workspace")).not.toBeInTheDocument();
  });
});
