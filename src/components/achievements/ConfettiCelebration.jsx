import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const confettiColors = [
  '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', 
  '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'
];

function createConfettiPiece(id) {
  return {
    id,
    x: Math.random() * 100,
    y: -10,
    rotation: Math.random() * 360,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
    size: Math.random() * 8 + 4,
    velocity: Math.random() * 3 + 2,
    rotationSpeed: Math.random() * 10 - 5
  };
}

export function ConfettiCelebration({ isActive, onComplete }) {
  const [confetti, setConfetti] = useState([]);
  const [animationId, setAnimationId] = useState(null);

  useEffect(() => {
    if (!isActive) {
      if (animationId) {
        cancelAnimationFrame(animationId);
        setAnimationId(null);
      }
      setConfetti([]);
      return;
    }

    // Create initial confetti
    const initialConfetti = Array.from({ length: 50 }, (_, i) => createConfettiPiece(i));
    setConfetti(initialConfetti);

    let startTime = Date.now();
    const duration = 3000; // 3 seconds

    const animate = () => {
      const elapsed = Date.now() - startTime;
      
      if (elapsed > duration) {
        setConfetti([]);
        setAnimationId(null);
        if (onComplete) onComplete();
        return;
      }

      setConfetti(prev => 
        prev.map(piece => ({
          ...piece,
          y: piece.y + piece.velocity,
          rotation: piece.rotation + piece.rotationSpeed,
          x: piece.x + Math.sin(elapsed * 0.001 + piece.id) * 0.5
        })).filter(piece => piece.y < 110) // Remove pieces that fall off screen
      );

      const id = requestAnimationFrame(animate);
      setAnimationId(id);
    };

    const id = requestAnimationFrame(animate);
    setAnimationId(id);

    return () => {
      if (id) cancelAnimationFrame(id);
    };
  }, [isActive, onComplete]);

  if (!isActive || confetti.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {confetti.map(piece => (
        <motion.div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.x}%`,
            top: `${piece.y}%`,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            transform: `rotate(${piece.rotation}deg)`,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%'
          }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.3 }}
        />
      ))}
    </div>
  );
}