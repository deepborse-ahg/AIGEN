const particles = Array.from({ length: 40 }, (_, index) => ({
  id: index + 1,
  size: 3 + ((index * 7) % 8),
  top: `${5 + ((index * 13) % 88)}%`,
  left: `${4 + ((index * 19) % 92)}%`,
  delay: `${(index % 9) * 0.45}s`,
  duration: `${14 + (index % 8) * 2}s`
}));

function ParticleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="particle absolute rounded-full bg-gradient-to-br from-brand-cyan/60 via-brand-indigo/50 to-brand-purple/40 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          style={{
            width: `${particle.size}px`,
            height: `${particle.size}px`,
            top: particle.top,
            left: particle.left,
            animationDelay: particle.delay,
            animationDuration: particle.duration
          }}
        />
      ))}
    </div>
  );
}

export default ParticleField;
