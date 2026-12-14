"use client";
import { useEffect, useState } from "react";

/**
 * Ticking "now" based on the server's clock, not the phone's, so a phone
 * with the wrong time can't unlock days early or late. Starts from the
 * server time so the first render matches the server-rendered HTML.
 */
export function useClock(serverNow: number): number {
  const [state, setState] = useState<{ now: number; offset: number | null }>({ now: serverNow, offset: null });

  useEffect(() => {
    const offset = serverNow - Date.now();
    const tick = () => setState({ now: Date.now() + offset, offset });
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [serverNow]);

  return state.now;
}
