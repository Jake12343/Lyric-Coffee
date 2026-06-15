export default function CoffeeBean({ className, color = '#3a2a1d' }) {
  return (
    <svg viewBox="0 0 60 90" className={className} fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M30 2C46 2 58 22 58 45C58 68 46 88 30 88C14 88 2 68 2 45C2 22 14 2 30 2Z"
        fill={color}
      />
      <path
        d="M30 10C20 26 20 64 30 80"
        stroke="#1a120c"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
