"use client";

import styles from "./DesktopIcon.module.css";

type Props = {
    label: string;
    emoji: string;
    onOpen: () => void;
};

export function DesktopIcon({ label, emoji, onOpen }: Props) {
    return (
        <button
            type="button"
            onDoubleClick={onOpen}
            onClick={onOpen}
            className={styles.button}
        >
            <span className={styles.icon} aria-hidden>
                {emoji}
            </span>
            <span className={styles.label}>{label}</span>
        </button>
    );
}
