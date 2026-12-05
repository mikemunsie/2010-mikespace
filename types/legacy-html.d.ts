import "react";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      font: React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          color?: string;
          size?: string | number;
          face?: string;
        },
        HTMLElement
      >;
    }
  }
}
