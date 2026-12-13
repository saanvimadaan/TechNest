import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import useDocumentTitle from '../hooks/useDocumentTitle';

const STATS = [['2019', 'Founded'], ['240K+', 'Orders shipped'], ['4.7★', 'Avg. customer rating'], ['18', 'Cities with same-day delivery']];
const TIMELINE = [
  ['2019', 'TechNest opens with 40 products', 'Just audio and wearables at first — categories we understood well enough to stand behind.'],
  ['2021', 'Launched the 2-year no-questions warranty', 'Our support inbox told us exactly what shoppers didn\'t trust about buying electronics online. We fixed that first.'],
  ['2023', 'Crossed 200,000 orders shipped', 'Expanded into computing and smart home, and opened same-day delivery in our first six cities.'],
  ['2026', 'Still answering our own support line', 'Bigger team now, same rule: a real person picks up, seven days a week.'],
];
const VALUES = [
  ['Honest warranty, always', 'No fine print designed to get us out of a claim. If it\'s covered, it\'s covered.'],
  ['A human on the other end', 'Every support ticket is read by a person who\'s allowed to actually solve your problem.'],
  ['Curated, not crammed', 'We\'d rather stock 200 products we trust than 20,000 we haven\'t tested.'],
];
const TEAM = [
  ['Ananya Rao', 'Co-founder, Product', 'photo-1580489944761-15a19d654956'],
  ['Dev Malhotra', 'Co-founder, Operations', 'photo-1519085360753-af0119f7cbe7'],
  ['Priya Nair', 'Head of Support', 'photo-1607346256330-dee7af15f7c5'],
  ['Rohan Iyer', 'Logistics Lead', 'photo-1573497019940-1c28c88b4f3e'],
];

export default function About() {
  useDocumentTitle('About');
  return (
    <>
      <PageHero trail={[{ label: 'Home', to: '/' }, { label: 'About' }]} eyebrow="WHO WE ARE" title={<>Tech should feel like <span className="grad">it belongs at home.</span></>}>
        <p>TechNest started because we were tired of choosing between good gadgets and good service. So we built a place that does both, and we&apos;ve kept it that way since.</p>
      </PageHero>

      <section className="section" style={{ paddingBottom: 24 }}>
        <div className="wrap">
          <Reveal className="stats-row">{STATS.map(([n, l]) => <div className="stat-card" key={l}><div className="stat-num">{n}</div><div className="stat-lbl">{l}</div></div>)}</Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="story-grid">
            <Reveal className="photo"><img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=900&auto=format&fit=crop" alt="Small team working at a desk with electronics" loading="lazy" /></Reveal>
            <Reveal>
              <span className="eyebrow">THE SHORT VERSION</span>
              <h2 style={{ margin: '10px 0 18px' }}>Built by three people annoyed with return policies</h2>
              <p>TechNest began in a two-bedroom flat with a spreadsheet, a stack of returned earbuds, and a shared frustration: every electronics store made warranty claims feel like a punishment for buying something that broke.</p>
              <p>We started small — curating a tight list of products we&apos;d actually vouch for, and answering support emails ourselves. That habit stuck. Every device on TechNest today still goes through the same filter: would we tell a friend to buy this?</p>
              <p>We&apos;re still not the biggest catalog in electronics, and we&apos;re fine with that. We&apos;d rather be the one you trust.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">HOW WE GOT HERE</span><h2>A few milestones</h2></div></Reveal>
          <Reveal className="timeline">{TIMELINE.map(([y, t, p]) => <div className="timeline-item" key={y}><div className="timeline-year">{y}</div><h4>{t}</h4><p>{p}</p></div>)}</Reveal>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">WHAT WE WON&apos;T COMPROMISE ON</span><h2>The rules we built the store around</h2></div></Reveal>
          <div className="value-grid">{VALUES.map(([t, p]) => <Reveal className="feat-card" key={t}><h4>{t}</h4><p>{p}</p></Reveal>)}</div>
        </div>
      </section>

      <section className="section" id="careers">
        <div className="wrap">
          <Reveal className="section-head"><div><span className="eyebrow">THE PEOPLE</span><h2>A small team, on purpose</h2></div><p>We&apos;re hiring for support and logistics roles — reach out if that sounds like you.</p></Reveal>
          <div className="team-grid">
            {TEAM.map(([name, role, img]) => (
              <Reveal className="team-card" key={name}>
                <div className="photo"><img src={`https://images.unsplash.com/${img}?q=80&w=400&auto=format&fit=crop`} alt={`${name}, ${role}`} loading="lazy" /></div>
                <h5>{name}</h5><span>{role}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Reveal className="news-box">
            <span className="eyebrow">SEE IT FOR YOURSELF</span>
            <h2>Take a look at what we sell</h2>
            <p>Every product on TechNest is one we&apos;d be happy to own ourselves.</p>
            <div className="center-cta" style={{ marginTop: 8 }}><Link to="/shop" className="btn btn-primary">Browse the shop</Link></div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
