import { HiOutlineDocumentText } from "react-icons/hi";
import { content } from "../data/content";

const ResumeButton = () => (
  <a
    className="resume-float"
    href={content.social.resume}
    target="_blank"
    rel="noreferrer"
  >
    <span>Resume</span>
    <HiOutlineDocumentText />
  </a>
);

export default ResumeButton;
