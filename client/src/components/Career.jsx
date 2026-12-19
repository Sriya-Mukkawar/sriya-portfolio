import { useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { content } from "../data/content";

gsap.registerPlugin(ScrollTrigger);

const siteLogo = (domain) => [
  `https://www.google.com/s2/favicons?domain=${domain}&sz=128`,
  `https://${domain}/favicon.ico`,
];

const careerLogos = {
  Yottix: siteLogo("www.yottix.com"),
  "21n": ["https://github.com/21nCo.png?size=128"],
  "Qurinom Solutions": siteLogo("www.qurinomsolutions.com"),
  "JPMorgan Chase": siteLogo("www.jpmorganchase.com"),
  "Youth Red Cross, VIT Chennai": siteLogo("indianredcross.org"),
  "VIT Chennai": siteLogo("vit.ac.in"),
};

const yearLabel = (period) =>
  period.toLowerCase().includes("present") ? "NOW" : period.split(/[\s-]/)[0];

const Company = ({ name }) => {
  const [source, setSource] = useState(0);
  const logo = careerLogos[name]?.[source];
  return (
    <h5>
      {logo && (
        <img
          src={logo}
          alt=""
          width="32"
          height="32"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setSource(source + 1)}
          style={{
            flex: "none",
            objectFit: "contain",
            boxSizing: "border-box",
            background: "#fff",
            padding: 3,
            borderRadius: 7,
            border: "1px solid var(--border)",
          }}
        />
      )}
      {name}
    </h5>
  );
};

const Career = () => {
  useEffect(() => {
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".career-section",
        start: "top 70%",
        end: "bottom 40%",
        scrub: 1.5,
        invalidateOnRefresh: true,
      },
    });

    timeline
      .fromTo(".career-timeline", { maxHeight: "0%" }, { maxHeight: "100%", duration: 1, ease: "none" }, 0)
      .fromTo(".career-timeline", { opacity: 0 }, { opacity: 1, duration: 0.2, immediateRender: false }, 0)
      .fromTo(
        ".career-info-box",
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, stagger: 0.1, duration: 0.5, immediateRender: false },
        0
      );

    return () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }, []);

  return (
    <section className="section career-section" id="career">
      <div className="career-container">
        <h2>
          My career <span>&</span>
          <br />
          experience
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot" />
          </div>
          {content.experiences.map((exp) => (
            <article className="career-info-box" key={`${exp.company}-${exp.period}`}>
              <div className="career-info-in">
                <div className="career-role">
                  <h4>{exp.position}</h4>
                  <Company name={exp.company} />
                </div>
                <h3>{yearLabel(exp.period)}</h3>
              </div>
              <p>{exp.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Career;
