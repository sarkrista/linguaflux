import { useState, useRef, type ReactNode, useLayoutEffect } from 'react';
import styles from './Tooltip.module.css';

interface Props {
    content: ReactNode;
    children: ReactNode;
    delay?: number;
}

const Tooltip: React.FC<Props> = ({ content, delay = 500, children }) => {
    const [visible, setVisible] = useState(false);
    const timeoutRef = useRef<number | null>(null);
    const anchorRef = useRef<HTMLSpanElement>(null);
    const tooltipRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ top: 0, left: 0 });

    const show = () => {
        timeoutRef.current = setTimeout(() => {
            setVisible(true);
        }, delay);
    };

    const hide = () => {
        if (timeoutRef.current !== null) {
            clearTimeout(timeoutRef.current);
            setVisible(false);
        }
    };

    useLayoutEffect(() => {
        if (!visible || !anchorRef.current || !tooltipRef.current) return;

        const anchorRect = anchorRef.current.getBoundingClientRect();
        const tooltipRect = tooltipRef.current.getBoundingClientRect();

        const margin = 8;

        let top = anchorRect.top - tooltipRect.height - margin;
        let left = anchorRect.left + anchorRect.width / 2 - tooltipRect.width / 2;

        if (left < margin) {
            left = margin;
        }

        if (left + tooltipRect.width > window.innerWidth - margin) {
            left = window.innerWidth - tooltipRect.width - margin;
        }

        if (top < margin) {
            top = anchorRect.bottom + margin;
        }

        setPosition({ top, left });
    }, [visible]);

    return (
        <span
            ref={anchorRef}
            style={{ position: 'relative' }}
            onMouseEnter={show}
            onMouseLeave={hide}
        >
            {children}

            {visible && (
                <div
                    ref={tooltipRef}
                    style={{
                        position: "fixed",
                        top: position.top,
                        left: position.left,
                    }}
                    className={styles.container}
                >
                    {content}
                </div>
            )}
        </span>
    );
}

export default Tooltip;