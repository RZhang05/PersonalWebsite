"use client";

import { useEffect, useState } from "react";
import type { WindowId } from "./OSDesktop";
import styles from "./Taskbar.module.css";

const TASK_LABELS: Record<WindowId, string> = {
    about: "About",
    projects: "Resume & Projects",
    contact: "Messages",
};

type Props = {
    openIds: WindowId[];
    onSelect: (id: WindowId) => void;
};

export function Taskbar({ openIds, onSelect }: Props) {
    const [time, setTime] = useState<string>("");

    useEffect(() => {
        const tick = () => {
            setTime(
                new Intl.DateTimeFormat(undefined, {
                    hour: "numeric",
                    minute: "2-digit",
                    second: "2-digit",
                }).format(new Date()),
            );
        };
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, []);

    return (
        <footer className={styles.root}>
            <div className={styles.appStrip}>
                {openIds.map((id) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => onSelect(id)}
                        className={styles.appBtn}
                    >
                        {TASK_LABELS[id]}
                    </button>
                ))}
            </div>

            <div className={styles.clock}>{time}</div>
        </footer>
    );
}
