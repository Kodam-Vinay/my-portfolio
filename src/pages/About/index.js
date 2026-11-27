import { useState } from "react";
import ScrollReveal from "../../components/ScrollReveal";
import HeadingReusableCode from "../../utils/HeadingReusableCode";
import AboutImage from "../../components/svgs/AboutImage";
import DownloadIcon from "../../components/svgs/DownloadIcon";
import { DOCX_URL, CLOUDINARY_ACCESS_URL, PDF_URL } from "../../config";

const About = ({ content }) => {
  const [expanded, setExpanded] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);

  return (
    <section className="page-section about-section" id="about">
      <HeadingReusableCode name="About" />
      <ScrollReveal className="about-me">
        <div className="my-data">
          <p>{content.summary}</p>
          {content.details && (
            <p className="about-extra" id="about-extra" hidden={!expanded}>{content.details}</p>
          )}
          <div className="about-actions">
            {content.details && <button className="border" type="button" aria-expanded={expanded}
              aria-controls="about-extra" onClick={() => setExpanded(!expanded)}>
              {expanded ? "Hide" : "Read More"}
            </button>}
            <div className="resume-picker" onBlur={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setResumeOpen(false);
            }} onKeyDown={event => {
              if (event.key === "Escape") {
                setResumeOpen(false);
                event.currentTarget.querySelector("button").focus();
              }
            }}>
              <button className="border" type="button" aria-expanded={resumeOpen}
                aria-controls="resume-formats" onClick={() => setResumeOpen(!resumeOpen)}>
                <DownloadIcon className="inline h-4 fill-blue-300 mr-2" />Resume
              </button>
              {resumeOpen && <div id="resume-formats" className="resume-formats">
                <a href={CLOUDINARY_ACCESS_URL + PDF_URL}>Download PDF</a>
                <a href={CLOUDINARY_ACCESS_URL.replace("image", "raw") + DOCX_URL}>Download DOCX</a>
              </div>}
            </div>
          </div>
        </div>
        <div className="about-illustration">
          <AboutImage className="h-52 sm:h-64 md:h-80" />
        </div>
      </ScrollReveal>
    </section>
  );
};
export default About;
