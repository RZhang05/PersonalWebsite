"use client";

import styles from "./ContactWindowContent.module.css";

const MESSAGES: {
    title: string;
    href: string;
    body: string;
}[] = [
        {
            title: "GitHub",
            href: "https://github.com/RZhang05",
            body: "https://github.com/RZhang05",
        },
        {
            title: "LinkedIn",
            href: "https://www.linkedin.com/in/rayzhang05",
            body: "https://www.linkedin.com/in/rayzhang05",
        },
        {
            title: "Email",
            href: "mailto:raymondzhang05@gmail.com",
            body: "raymondzhang05@gmail.com",
        },
        {
            title: "Phone",
            href: "tel:+14163172218",
            body: "+1 (416) 317-2218",
        },
    ];

export function ContactWindowContent() {
    return (
        <div className={styles.root}>
            <header className={styles.toolbar}>
                <div className={styles.toolbarTitle}>Contact</div>
            </header>
            <div className={styles.chat} role="log" aria-label="Contact links">
                <div className={styles.row}>
                    <div className={styles.bubble}>
                        <span className={styles.outgoingText} aria-label="contact info">
                            Heres my contact info!
                        </span>
                    </div>
                </div>
                {MESSAGES.map((msg) => (
                    <div key={msg.title} className={styles.row}>
                        <div className={styles.bubble}>
                            <div className={styles.bubbleTitle}>{msg.title}</div>
                            <a
                                href={msg.href}
                                className={styles.bubbleLink}
                                {...(msg.href.startsWith("http")
                                    ? { target: "_blank" as const, rel: "noopener noreferrer" }
                                    : {})}
                            >
                                {msg.body}
                            </a>
                        </div>
                    </div>
                ))}
                <div className={`${styles.row} ${styles.rowIncoming}`}>
                    <div className={styles.bubbleIncoming}>
                        <span className={styles.incomingEmoji} aria-label="Thumbs up">
                            👍
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
