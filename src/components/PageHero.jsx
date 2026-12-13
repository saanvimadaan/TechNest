import { Link } from 'react-router-dom';

export function Breadcrumb({ trail }) {
  return (
    <div className="breadcrumb" role="navigation" aria-label="Breadcrumb">
      {trail.map((item, i) => (
        <span key={`${item.label}-${i}`} style={{ display: 'contents' }}>
          {i > 0 && <span aria-hidden="true">/</span>}
          {item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
        </span>
      ))}
    </div>
  );
}

export default function PageHero({ trail, eyebrow, title, children, style }) {
  return (
    <section className="page-hero" style={style}>
      <div className="wrap">
        <Breadcrumb trail={trail} />
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}
