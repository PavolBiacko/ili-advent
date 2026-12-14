// Lets inline styles set CSS variables, e.g. style={{ "--i": 3 }}.
import "react";

declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
