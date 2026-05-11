const particles = Array.from({ length: 34 }, (_, index) => ({
  id: index + 1,
  size: 4 + ((index * 7) % 12),
  top: `${5 + ((index * 13) % 88)}%`,
  left: `${4 + ((index * 19) % 92)}%`,
  delay: `${(index % 9) * 0.45}s`,
  duration: `${12 + (index % 8) * 2}s`
}));

function ParticleField() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="particle absolute rounded-full bg-gradient-to-br from-cyan-300/80 via-fuchsia-300/70 to-rose-300/70"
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
