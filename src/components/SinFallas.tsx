"use client";
import { Component, type ReactNode } from "react";

/** Si una pieza decorativa (como el mapa) falla, se oculta sola y el resto de la página sigue funcionando. */
export class SinFallas extends Component<{ children: ReactNode; fallback?: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() {
    return { fallo: true };
  }
  componentDidCatch(e: unknown) {
    console.error("Pieza con falla, se oculta:", e);
  }
  render() {
    return this.state.fallo ? (this.props.fallback ?? null) : this.props.children;
  }
}
