import { Link } from 'react-router-dom';

export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M5 15 L16 5 L27 15" stroke="#8b5cf6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 13 V27 H23 V13" stroke="#35d0dd" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="21" r="3" fill="#ff7a7a" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="TechNest home">
      <LogoMark />
      <span className="logo-text">Tech<span>Nest</span></span>
    </Link>
  );
}
