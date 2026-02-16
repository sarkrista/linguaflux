import React, { useEffect, useState, type ReactNode } from 'react';

interface ParallaxProps {
    depth?: number;
    children: ReactNode;
}

export const Parallax: React.FC<ParallaxProps> = ({ depth = 30, children }) => {
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const centerX = window.innerWidth / 2;
            const centerY = window.innerHeight / 2;

            const moveX = ((e.clientX - centerX) / centerX) * depth;
            const moveY = ((e.clientY - centerY) / centerY) * depth;

            setOffset({ x: moveX, y: moveY });
        };

        window.addEventListener("mousemove", handleMouseMove);
        return () => window.removeEventListener("mousemove", handleMouseMove);
    });

    return (
        <div style={{
            transform: `translate(${offset.x}px, ${offset.y}px)`
        }}>
            {children}
        </div>
    );
};

export default Parallax;