declare module "epubjs" {
  export type Rendition = {
    themes: { default(rules: Record<string, unknown>): void };
    display(target?: string): Promise<unknown>;
    next(): Promise<unknown>;
    prev(): Promise<unknown>;
    destroy(): void;
    on(event: string, callback: (...args: any[]) => void): void;
    location: { start?: { index?: number } };
  };

  export type Book = {
    loaded: {
      navigation: Promise<{ toc: Array<{ label: string; href: string }> }>;
    };
    spine: { get(index: number): any };
    renderTo(element: HTMLElement, options?: Record<string, unknown>): Rendition;
    destroy(): void;
  };

  export default function ePub(input: ArrayBuffer | string): Book;
}
