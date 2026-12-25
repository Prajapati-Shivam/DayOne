import {
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  HardDrive,
  Sparkles,
} from "lucide-react";
import { Wordmark } from "@/components/wordmark";
import { Button } from "@/components/ui/button";
import { CareerHub } from "@/components/career-hub";
import { careers } from "@/lib/simulation/catalog";

const steps = [
  {
    number: "01",
    title: "Choose a profession",
    description:
      "Explore six different kinds of work, each with its own decisions and daily rhythm.",
  },
  {
    number: "02",
    title: "Try the work",
    description:
      "Work through practical tasks, real constraints, and a change in the day.",
  },
  {
    number: "03",
    title: "Reflect on the day",
    description:
      "See what you completed and what the choices changed in a transparent report.",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <Wordmark />
        <Button asChild variant="outline" className="header-action">
          <a href="#how-it-works">
            Explore how it works <ArrowRight size={15} aria-hidden="true" />
          </a>
        </Button>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> Six careers to explore
          </div>
          <h1 id="hero-title">
            Try the work <br />
            before you <span>choose the path.</span>
          </h1>
          <p className="hero-description">
            Step into a working day. Take on real tasks, navigate a change of
            plan, and discover what the work actually feels like.
          </p>
          <div className="hero-actions">
            <Button asChild className="primary-action">
              <a href="#professions">
                Find your first day <ArrowRight size={17} aria-hidden="true" />
              </a>
            </Button>
            <span className="time-note">
              <Clock3 size={17} aria-hidden="true" /> About 15 minutes per day
            </span>
          </div>
          <p className="hero-proof">
            <HardDrive size={17} aria-hidden="true" /> No account needed.
            Progress stays in this browser.
          </p>
        </div>
        <div
          className="hero-visual"
          aria-label="Illustration of a focused desk with a notebook, laptop, and coffee"
        >
          <div className="sun-shape" />
          <div className="visual-caption">
            <span>MONDAY, 9:00 AM</span>
            <span>YOUR FIRST DAY</span>
          </div>
          <div className="desk-scene">
            <div className="desk-shadow" />
            <div className="plant">
              <span />
              <i />
              <b />
            </div>
            <div className="lamp">
              <span className="lamp-head" />
              <span className="lamp-neck" />
              <span className="lamp-base" />
            </div>
            <div className="laptop">
              <div className="laptop-screen">
                <div className="screen-top">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="screen-content">
                  <div className="screen-kicker">TODAY’S BRIEF</div>
                  <div className="screen-title">
                    A small fix.
                    <br />A meaningful impact.
                  </div>
                  <div className="screen-lines">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="screen-tag">
                    <span /> SHIPPING RULE REVIEW
                  </div>
                </div>
              </div>
              <div className="laptop-keyboard">
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
            <div className="coffee">
              <div className="coffee-top" />
              <div className="coffee-handle" />
              <span>
                DAY
                <br />
                ONE
              </span>
            </div>
            <div className="notebook">
              <div className="notebook-line" />
              <div className="notebook-copy">
                <i />
                <i />
                <i />
                <i />
              </div>
              <span>TO DO</span>
            </div>
            <span className="sparkle sparkle-one">✳</span>
            <span className="sparkle sparkle-two">✳</span>
            <div className="scene-note">
              <span className="scene-note-icon">
                <BriefcaseBusiness size={15} />
              </span>
              <span>
                <strong>Start with the real work</strong>
                <small>Small, practical, and true to the role</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <CareerHub
        cards={Object.entries(careers).map(
          ([slot, { scenario, summary, minutes }]) => ({
            slot: slot as keyof typeof careers,
            role: scenario.role,
            summary,
            minutes,
          }),
        )}
      />

      <section
        className="how-section"
        id="how-it-works"
        aria-labelledby="how-title"
      >
        <div className="section-heading">
          <div>
            <span className="section-kicker">YOUR FIRST DAY, MADE SIMPLE</span>
            <h2 id="how-title">A little more than a job description.</h2>
          </div>
          <p>
            Move at your own pace. Your work and choices shape how the day ends.
          </p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer className="site-footer">
        <span className="wordmark footer-mark">
          dayone<span className="wordmark-period">.</span>
        </span>
        <span>Experience the career before choosing it.</span>
        <span>Made for curious next steps.</span>
      </footer>
    </main>
  );
}
