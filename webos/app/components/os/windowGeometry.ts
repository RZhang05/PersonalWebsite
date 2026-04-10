/** Clamp top-left (x, y) so the window stays partially inside the content box. */
export function clampWindowPosition(
    x: number,
    y: number,
    windowWidth: number,
    windowHeight: number,
    boundsWidth: number,
    boundsHeight: number,
    minVisible = 48,
): { x: number; y: number } {
    const minX = -windowWidth + minVisible;
    const maxX = boundsWidth - minVisible;
    const minY = 0;
    const maxY = Math.max(0, boundsHeight - minVisible);

    return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
    };
}

export const WINDOW_MIN_WIDTH = 280;
export const WINDOW_MIN_HEIGHT = 160;

/** Clamp size and position so the window fits constraints and stays partially on-screen. */
export function clampWindowLayout(
    x: number,
    y: number,
    width: number,
    height: number,
    boundsWidth: number,
    boundsHeight: number,
    minW = WINDOW_MIN_WIDTH,
    minH = WINDOW_MIN_HEIGHT,
): { x: number; y: number; width: number; height: number } {
    const w = Math.min(Math.max(width, minW), boundsWidth);
    const h = Math.min(Math.max(height, minH), boundsHeight);
    const pos = clampWindowPosition(x, y, w, h, boundsWidth, boundsHeight);
    return { x: pos.x, y: pos.y, width: w, height: h };
}

export function getDefaultWindowSize(contentEl: HTMLElement): {
    width: number;
    height: number;
} {
    const cw = contentEl.clientWidth;
    const ch = contentEl.clientHeight;
    const remPx = 16;
    const width = Math.min(cw * 0.92, 28 * remPx);
    const height = Math.min(Math.max(ch * 0.45, 260), Math.min(ch * 0.88, 560));
    return { width, height };
}

/** Minimum height when opening the About panel so typical content fits without scrolling. Tune if rows change. */
export const ABOUT_WINDOW_MIN_HEIGHT = 520;

/** Minimum height for the Messages-style contact window (toolbar + bubbles). */
export const CONTACT_WINDOW_MIN_HEIGHT = 420;

/** Finder-style projects list: header + rows. */
export const PROJECT_WINDOW_MIN_HEIGHT = 400;
export const PROJECT_WINDOW_MIN_WIDTH = 480;

export type DefaultWindowOpenOptions = {
    /** Ensure window is at least this tall (e.g. About panel with many rows). */
    minHeight?: number;
    /** Ensure window is at least this wide (e.g. projects table). */
    minWidth?: number;
};

/** Placement for a newly opened window (centered / staggered) with default size. */
export function getDefaultWindowOpenState(
    contentEl: HTMLElement,
    staggerIndex: number,
    options?: DefaultWindowOpenOptions,
): { x: number; y: number; width: number; height: number } {
    const cw = contentEl.clientWidth;
    const ch = contentEl.clientHeight;
    let { width, height } = getDefaultWindowSize(contentEl);
    if (options?.minWidth !== undefined) {
        width = Math.max(width, options.minWidth);
    }
    width = Math.min(width, cw);
    if (options?.minHeight !== undefined) {
        height = Math.max(height, options.minHeight);
    }
    height = Math.min(height, ch);
    const stagger = staggerIndex * 16;
    if (cw <= 0 || ch <= 0) {
        return {
            x: 48 + stagger,
            y: 80 + stagger,
            width: Math.max(448, options?.minWidth ?? 448),
            height: Math.max(320, options?.minHeight ?? 320),
        };
    }
    const x = (cw - width) / 2 + stagger;
    let y = ch * 0.18 + stagger;
    const margin = 8;
    y = Math.min(y, Math.max(0, ch - height - margin));
    return { x, y, width, height };
}
