"use client";

import type { PointerEvent as ReactPointerEvent, ReactNode, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import styles from "./WindowFrame.module.css";
import {
    clampWindowLayout,
    clampWindowPosition,
    WINDOW_MIN_HEIGHT,
    WINDOW_MIN_WIDTH,
} from "./windowGeometry";

export type ResizeEdge = "e" | "s" | "se" | "sw" | "w";

type Props = {
    title: string;
    children: ReactNode;
    zIndex: number;
    x: number;
    y: number;
    width: number;
    height: number;
    boundsRef: RefObject<HTMLElement | null>;
    onLayoutChange: (layout: {
        x: number;
        y: number;
        width: number;
        height: number;
    }) => void;
    onClose: () => void;
    onFocus: () => void;
};

function applyResizeDelta(
    edge: ResizeEdge,
    start: { x: number; y: number; w: number; h: number },
    dx: number,
    dy: number,
): { x: number; y: number; w: number; h: number } {
    const { x, y, w, h } = start;
    switch (edge) {
        case "se":
            return { x, y, w: w + dx, h: h + dy };
        case "e":
            return { x, y, w: w + dx, h };
        case "s":
            return { x, y, w, h: h + dy };
        case "w":
            return { x: x + dx, y, w: w - dx, h };
        case "sw":
            return { x: x + dx, y, w: w - dx, h: h + dy };
        default:
            return { x, y, w, h };
    }
}

const RESIZE_CURSOR: Record<ResizeEdge, string> = {
    e: "ew-resize",
    w: "ew-resize",
    s: "ns-resize",
    se: "nwse-resize",
    sw: "nesw-resize",
};

function enforceMinSize(
    edge: ResizeEdge,
    next: { x: number; y: number; w: number; h: number },
    start: { x: number; y: number; w: number; h: number },
): { x: number; y: number; w: number; h: number } {
    let { x, y, w, h } = next;
    if (w < WINDOW_MIN_WIDTH) {
        w = WINDOW_MIN_WIDTH;
        if (edge === "w" || edge === "sw") {
            x = start.x + start.w - WINDOW_MIN_WIDTH;
        }
    }
    if (h < WINDOW_MIN_HEIGHT) {
        h = WINDOW_MIN_HEIGHT;
    }
    return { x, y, w, h };
}

export function WindowFrame({
    title,
    children,
    zIndex,
    x,
    y,
    width,
    height,
    boundsRef,
    onLayoutChange,
    onClose,
    onFocus,
}: Props) {
    const rootRef = useRef<HTMLDivElement>(null);
    const interactionRef = useRef<"none" | "drag" | "resize">("none");
    const resizeEdgeRef = useRef<ResizeEdge | null>(null);

    const startDragRef = useRef({ x: 0, y: 0, px: 0, py: 0, w: 0, h: 0 });
    const lastPosRef = useRef({ x: 0, y: 0 });

    const startResizeRef = useRef({
        x: 0,
        y: 0,
        w: 0,
        h: 0,
        px: 0,
        py: 0,
    });

    useLayoutEffect(() => {
        const el = rootRef.current;
        if (!el || interactionRef.current !== "none") return;
        el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        el.style.width = `${width}px`;
        el.style.height = `${height}px`;
    }, [x, y, width, height]);

    const applyRootLayout = (
        nx: number,
        ny: number,
        nw: number,
        nh: number,
    ) => {
        const el = rootRef.current;
        if (!el) return;
        el.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
        el.style.width = `${nw}px`;
        el.style.height = `${nh}px`;
    };

    const onDragHandlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        onFocus();
        if (!boundsRef.current) return;

        interactionRef.current = "drag";
        document.body.style.cursor = "grabbing";
        startDragRef.current = {
            x,
            y,
            px: e.clientX,
            py: e.clientY,
            w: width,
            h: height,
        };
        lastPosRef.current = { x, y };

        const handle = e.currentTarget;
        handle.setPointerCapture(e.pointerId);

        const onMove = (ev: PointerEvent) => {
            if (interactionRef.current !== "drag" || !rootRef.current) return;
            const nx =
                startDragRef.current.x + (ev.clientX - startDragRef.current.px);
            const ny =
                startDragRef.current.y + (ev.clientY - startDragRef.current.py);
            lastPosRef.current = { x: nx, y: ny };
            applyRootLayout(nx, ny, startDragRef.current.w, startDragRef.current.h);
        };

        const onUp = (ev: PointerEvent) => {
            handle.releasePointerCapture(ev.pointerId);
            handle.removeEventListener("pointermove", onMove);
            handle.removeEventListener("pointerup", onUp);
            handle.removeEventListener("pointercancel", onUp);

            interactionRef.current = "none";
            document.body.style.cursor = "";

            const rootEl = rootRef.current;
            const boundsEl = boundsRef.current;
            if (!rootEl || !boundsEl) return;

            const { x: nx, y: ny } = lastPosRef.current;
            const clamped = clampWindowPosition(
                nx,
                ny,
                rootEl.offsetWidth,
                rootEl.offsetHeight,
                boundsEl.clientWidth,
                boundsEl.clientHeight,
            );
            applyRootLayout(
                clamped.x,
                clamped.y,
                startDragRef.current.w,
                startDragRef.current.h,
            );
            onLayoutChange({
                x: clamped.x,
                y: clamped.y,
                width: startDragRef.current.w,
                height: startDragRef.current.h,
            });
        };

        handle.addEventListener("pointermove", onMove);
        handle.addEventListener("pointerup", onUp);
        handle.addEventListener("pointercancel", onUp);
    };

    const onResizePointerDown =
        (edge: ResizeEdge) => (e: ReactPointerEvent<HTMLDivElement>) => {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            onFocus();
            if (!boundsRef.current) return;

            interactionRef.current = "resize";
            resizeEdgeRef.current = edge;
            document.body.style.cursor = RESIZE_CURSOR[edge];
            startResizeRef.current = {
                x,
                y,
                w: width,
                h: height,
                px: e.clientX,
                py: e.clientY,
            };

            const handle = e.currentTarget;
            handle.setPointerCapture(e.pointerId);

            const onMove = (ev: PointerEvent) => {
                if (interactionRef.current !== "resize" || !rootRef.current) return;
                const ed = resizeEdgeRef.current;
                if (!ed) return;
                const dx = ev.clientX - startResizeRef.current.px;
                const dy = ev.clientY - startResizeRef.current.py;
                const raw = applyResizeDelta(
                    ed,
                    {
                        x: startResizeRef.current.x,
                        y: startResizeRef.current.y,
                        w: startResizeRef.current.w,
                        h: startResizeRef.current.h,
                    },
                    dx,
                    dy,
                );
                const next = enforceMinSize(ed, raw, {
                    x: startResizeRef.current.x,
                    y: startResizeRef.current.y,
                    w: startResizeRef.current.w,
                    h: startResizeRef.current.h,
                });
                applyRootLayout(next.x, next.y, next.w, next.h);
            };

            const onUp = (ev: PointerEvent) => {
                handle.releasePointerCapture(ev.pointerId);
                handle.removeEventListener("pointermove", onMove);
                handle.removeEventListener("pointerup", onUp);
                handle.removeEventListener("pointercancel", onUp);

                interactionRef.current = "none";
                resizeEdgeRef.current = null;
                document.body.style.cursor = "";

                const rootEl = rootRef.current;
                const boundsEl = boundsRef.current;
                if (!rootEl || !boundsEl) return;

                const ed = edge;
                const dx = ev.clientX - startResizeRef.current.px;
                const dy = ev.clientY - startResizeRef.current.py;
                const raw = applyResizeDelta(
                    ed,
                    {
                        x: startResizeRef.current.x,
                        y: startResizeRef.current.y,
                        w: startResizeRef.current.w,
                        h: startResizeRef.current.h,
                    },
                    dx,
                    dy,
                );
                const sized = enforceMinSize(ed, raw, {
                    x: startResizeRef.current.x,
                    y: startResizeRef.current.y,
                    w: startResizeRef.current.w,
                    h: startResizeRef.current.h,
                });
                const clamped = clampWindowLayout(
                    sized.x,
                    sized.y,
                    sized.w,
                    sized.h,
                    boundsEl.clientWidth,
                    boundsEl.clientHeight,
                );
                applyRootLayout(
                    clamped.x,
                    clamped.y,
                    clamped.width,
                    clamped.height,
                );
                onLayoutChange(clamped);
            };

            handle.addEventListener("pointermove", onMove);
            handle.addEventListener("pointerup", onUp);
            handle.addEventListener("pointercancel", onUp);
        };

    return (
        <div
            ref={rootRef}
            role="dialog"
            aria-labelledby={`win-title-${title}`}
            className={styles.root}
            style={{ zIndex }}
            onPointerDown={onFocus}
        >
            <div className={styles.titleBar}>
                <div className={styles.controls}>
                    <button
                        type="button"
                        onClick={onClose}
                        className={styles.closeBtn}
                        aria-label={`Close ${title}`}
                    />
                    <span className={styles.dotAmber} aria-hidden />
                    <span className={styles.dotGreen} aria-hidden />
                </div>
                <div
                    className={styles.dragHandle}
                    onPointerDown={onDragHandlePointerDown}
                >
                    <h2 id={`win-title-${title}`} className={styles.title}>
                        {title}
                    </h2>
                    <span className={styles.spacer} aria-hidden />
                </div>
            </div>
            <div className={styles.body}>{children}</div>

            <div
                role="presentation"
                className={`${styles.resizeHandle} ${styles.resizeW}`}
                onPointerDown={onResizePointerDown("w")}
            />
            <div
                role="presentation"
                className={`${styles.resizeHandle} ${styles.resizeE}`}
                onPointerDown={onResizePointerDown("e")}
            />
            <div
                role="presentation"
                className={`${styles.resizeHandle} ${styles.resizeS}`}
                onPointerDown={onResizePointerDown("s")}
            />
            <div
                role="presentation"
                className={`${styles.resizeHandle} ${styles.resizeSE}`}
                onPointerDown={onResizePointerDown("se")}
            />
            <div
                role="presentation"
                className={`${styles.resizeHandle} ${styles.resizeSW}`}
                onPointerDown={onResizePointerDown("sw")}
            />
        </div>
    );
}
