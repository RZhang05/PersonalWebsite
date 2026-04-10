"use client";

import { useId } from "react";
import styles from "./AboutWindowContent.module.css";

export function AboutWindowContent() {
    const openToWork = true;
    const checkboxId = useId();

    return (
        <div className={styles.root}>
            <header className={styles.hero}>
                <div className={styles.imagePlaceholder} aria-hidden>
                    <span className={styles.imagePlaceholderLabel}>Photo</span>
                </div>
                <h1 className={styles.name}>Raymond Zhang</h1>
                <p className={styles.tagline}>Software Engineer with 2 years of experience in various domains, including concentrated work on compilers. </p>
            </header>

            <dl className={styles.specs}>
                <div className={styles.row}>
                    <dt className={styles.label}>Interests</dt>
                    <dd className={`${styles.value} ${styles.placeholder}`}>
                        Compilers, AI, Security
                    </dd>
                </div>
                <div className={styles.row}>
                    <dt className={styles.label}>Hobbies</dt>
                    <dd className={`${styles.value} ${styles.placeholder}`}>
                        Volleyball, Bouldering
                    </dd>
                </div>
                <div className={styles.row}>
                    <dt className={styles.label}>Location</dt>
                    <dd className={`${styles.value} ${styles.placeholder}`}>
                        Ontario, Canada
                    </dd>
                </div>
                <div className={styles.row}>
                    <dt className={styles.label}>Open to work</dt>
                    <dd className={styles.value}>
                        <input
                            id={checkboxId}
                            type="checkbox"
                            className={styles.checkbox}
                            checked={openToWork}
                            disabled={true}
                            aria-label="Open to work"
                        />
                    </dd>
                </div>
                <div className={styles.row}>
                    <dt className={styles.label}>Open to relocation</dt>
                    <dd className={styles.value}>
                        <input
                            id={checkboxId}
                            type="checkbox"
                            className={styles.checkbox}
                            checked={openToWork}
                            disabled={true}
                            aria-label="Open to relocation"
                        />
                    </dd>
                </div>
            </dl>
        </div>
    );
}
