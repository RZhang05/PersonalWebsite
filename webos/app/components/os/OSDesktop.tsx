"use client";

import { useCallback, useRef, useState } from "react";
import { DesktopIcon } from "./DesktopIcon";
import styles from "./OSDesktop.module.css";
import { Taskbar } from "./Taskbar";
import { WindowFrame } from "./WindowFrame";
import { AboutWindowContent } from "./AboutWindowContent";
import { ContactWindowContent } from "./ContactWindowContent";
import { ProjectsWindowContent } from "./ProjectsWindowContent";
import {
    ABOUT_WINDOW_MIN_HEIGHT,
    CONTACT_WINDOW_MIN_HEIGHT,
    getDefaultWindowOpenState,
    PROJECT_WINDOW_MIN_HEIGHT,
    PROJECT_WINDOW_MIN_WIDTH,
} from "./windowGeometry";

export type WindowId = "about" | "projects" | "contact";

type OpenWindow = {
    id: WindowId;
    z: number;
    x: number;
    y: number;
    width: number;
    height: number;
};

const WINDOW_LABELS: Record<WindowId, string> = {
    about: "About",
    projects: "Resume & Projects",
    contact: "Messages",
};

export function OSDesktop() {
    const [open, setOpen] = useState<OpenWindow[]>([]);
    const [zTop, setZTop] = useState(1);
    const contentRef = useRef<HTMLDivElement>(null);

    const launchOrFocus = useCallback((id: WindowId) => {
        setZTop((z) => {
            const next = z + 1;
            setOpen((list) => {
                const idx = list.findIndex((w) => w.id === id);
                if (idx === -1) {
                    const el = contentRef.current;
                    const layout = el
                        ? getDefaultWindowOpenState(el, list.length, {
                            minHeight:
                                id === "about"
                                    ? ABOUT_WINDOW_MIN_HEIGHT
                                    : id === "contact"
                                        ? CONTACT_WINDOW_MIN_HEIGHT
                                        : id === "projects"
                                            ? PROJECT_WINDOW_MIN_HEIGHT
                                            : undefined,
                            minWidth:
                                id === "projects"
                                    ? PROJECT_WINDOW_MIN_WIDTH
                                    : undefined,
                        })
                        : {
                            x: 48,
                            y: 80,
                            width:
                                id === "projects"
                                    ? PROJECT_WINDOW_MIN_WIDTH
                                    : 448,
                            height:
                                id === "about"
                                    ? ABOUT_WINDOW_MIN_HEIGHT
                                    : id === "contact"
                                        ? CONTACT_WINDOW_MIN_HEIGHT
                                        : id === "projects"
                                            ? PROJECT_WINDOW_MIN_HEIGHT
                                            : 320,
                        };
                    return [
                        ...list,
                        {
                            id,
                            z: next,
                            x: layout.x,
                            y: layout.y,
                            width: layout.width,
                            height: layout.height,
                        },
                    ];
                }
                return list.map((w) => (w.id === id ? { ...w, z: next } : w));
            });
            return next;
        });
    }, []);

    const closeWindow = useCallback((id: WindowId) => {
        setOpen((list) => list.filter((w) => w.id !== id));
    }, []);

    const focusWindow = useCallback((id: WindowId) => {
        setZTop((z) => {
            const next = z + 1;
            setOpen((list) =>
                list.map((w) => (w.id === id ? { ...w, z: next } : w)),
            );
            return next;
        });
    }, []);

    const handleLayoutChange = useCallback(
        (
            id: WindowId,
            layout: { x: number; y: number; width: number; height: number },
        ) => {
            setOpen((list) =>
                list.map((w) => (w.id === id ? { ...w, ...layout } : w)),
            );
        },
        [],
    );

    return (
        <div className={styles.root}>
            <div className={styles.wallpaper} aria-hidden />
            <div className={styles.glow} aria-hidden />

            <div ref={contentRef} className={styles.content}>
                <div className={styles.iconGrid}>
                    <DesktopIcon
                        label="About"
                        emoji="👤"
                        onOpen={() => launchOrFocus("about")}
                    />
                    <DesktopIcon
                        label="Resume & Projects"
                        emoji="📁"
                        onOpen={() => launchOrFocus("projects")}
                    />
                    <DesktopIcon
                        label="Contact"
                        emoji="💬"
                        onOpen={() => launchOrFocus("contact")}
                    />
                </div>

                {open.map((w) => (
                    <WindowFrame
                        key={w.id}
                        title={WINDOW_LABELS[w.id]}
                        zIndex={w.z}
                        x={w.x}
                        y={w.y}
                        width={w.width}
                        height={w.height}
                        boundsRef={contentRef}
                        onLayoutChange={(layout) => handleLayoutChange(w.id, layout)}
                        onClose={() => closeWindow(w.id)}
                        onFocus={() => focusWindow(w.id)}
                    >
                        <WindowBody id={w.id} />
                    </WindowFrame>
                ))}
            </div>

            <Taskbar
                openIds={open.map((w) => w.id)}
                onSelect={launchOrFocus}
            />
        </div>
    );
}

function WindowBody({ id }: { id: WindowId }) {
    switch (id) {
        case "about":
            return <AboutWindowContent />;
        case "projects":
            return <ProjectsWindowContent />;
        case "contact":
            return <ContactWindowContent />;
        default:
            return null;
    }
}
