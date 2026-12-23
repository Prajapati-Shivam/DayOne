import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Compass, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoFixture } from "@/lib/schema";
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
        <Link className="wordmark" href="/" aria-label="DayOne home">
          <span className="brand-mark" aria-hidden="true">
            <Compass size={20} strokeWidth={2.1} />
          </span>
          <span>
            dayone<span className="wordmark-period">.</span>
          </span>
        </Link>
        <span className="header-note">
          <span className="status-dot" aria-hidden="true" /> A career
          exploration experience
        </span>
        <Button asChild variant="outline" className="header-action">
          <a href="#how-it-works">
            Explore how it works <ArrowRight size={15} aria-hidden="true" />
          </a>
        </Button>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} aria-hidden="true" /> A different way to explore
            your next step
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
              <span className="time-icon" aria-hidden="true">
                ◷
              </span>{" "}
              About 15 minutes per day
            </span>
          </div>
          <div
            className="hero-proof"
            aria-label="Designed for thoughtful exploration"
          >
            <span className="proof-avatars" aria-hidden="true">
              <i>S</i>
              <i>U</i>
              <i>D</i>
            </span>
            <span>
              Six paths to explore
              <br />
              <strong>One day at a time</strong>
            </span>
          </div>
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

      <section
        className="role-strip"
        id="professions"
        aria-label="Professions available in the full experience"
      >
        <span className="strip-label">SIX REAL PATHS</span>
        <span>Software Developer</span>
        <i />
        <span>UI/UX Designer</span>
        <i />
        <span>Product Manager</span>
        <i />
        <span>Data Analyst</span>
        <i />
        <span>Digital Marketer</span>
        <i />
        <span>Architect</span>
      </section>
      <section
        aria-labelledby="career-workdays"
        className="mx-auto grid max-w-5xl gap-4 px-5 py-8 sm:px-8"
      >
        <h2 id="career-workdays" className="text-2xl font-semibold">
          Available workdays
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {Object.entries(careers).map(([slot, career]) => (
            <article
              key={slot}
              className="grid gap-3 rounded-lg border border-stone-200 bg-white p-5"
            >
              <h3 className="text-lg font-semibold">{career.scenario.role}</h3>
              <p className="text-sm text-stone-700">
                {career.summary} About {career.minutes} minutes.
              </p>
              <div className="flex flex-wrap gap-3 self-end">
                <Button asChild>
                  <Link href={`/work/${slot}`}>
                    {slot === "developer"
                      ? "Open Developer workspace"
                      : `Open ${career.scenario.role} workspace`}
                  </Link>
                </Button>
                {slot === "developer" && (
                  <Button asChild variant="outline">
                    <Link href="/work/developer-demo">
                      Open guided Developer demo
                    </Link>
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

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
        <div className="foundation-note">
          {demoFixture.title} · {demoFixture.durationMinutes} minute starter
          scenario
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
