"use client";

import { Component, type ReactNode } from "react";
import { useJourney } from "@/store/journey";

/**
 * If WebGL creation or a shader compile throws, fall back to the text
 * portfolio instead of Next's application error screen.
 */
export class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("3D scene failed, switching to text version", error);
    useJourney.getState().setTier("static");
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
