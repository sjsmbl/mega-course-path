import "./christmas.css";

const snowflakes = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${(i % 8) * -1.7}s`,
  duration: `${9 + (i % 7) * 2}s`,
  size: `${3 + (i % 3) * 2}px`,
}));

export default function ChristmasTheme() {
  return (
    <div className="christmas-overlay" aria-hidden="true">
      <div className="christmas-lights">
        {Array.from({ length: 22 }, (_, i) => (
          <span key={i} className="christmas-bulb" />
        ))}
      </div>
      {snowflakes.map((flake, i) => (
        <span
          key={i}
          className="christmas-snowflake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            width: flake.size,
            height: flake.size,
          }}
        />
      ))}
    </div>
  );
}
