import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: "grid",
          placeItems: "center",
          height: "100dvh",
          textAlign: "center",
          padding: 32,
          fontFamily: "inherit",
          color: "#2b2142"
        }}>
          <div>
            <p style={{ fontSize: "4rem" }}>🫧</p>
            <p style={{ fontSize: "1.2rem", fontWeight: 700 }}>Algo se rompio</p>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              style={{
                marginTop: 16,
                padding: "12px 28px",
                borderRadius: 16,
                background: "linear-gradient(135deg, #ffe07f, #ffb8cf)",
                border: "none",
                fontWeight: 800,
                fontSize: "1rem",
                cursor: "pointer"
              }}
            >
              Volver a empezar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
