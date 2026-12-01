import type { CourseSourceCredit as CourseSourceCreditData } from '../../content/course-types';
import './CourseSourceCredit.css';

export default function CourseSourceCredit({ credit }: { credit: CourseSourceCreditData }) {
  return (
    <aside className="course-source-credit" aria-label="原作者与原始项目">
      <a
        className="course-source-credit-author"
        href={credit.profileUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          className="course-source-credit-avatar"
          src={credit.avatarUrl}
          alt={`${credit.name} 的 GitHub 头像`}
          loading="lazy"
          decoding="async"
        />
        <span className="course-source-credit-author-copy">
          <span className="course-source-credit-label">原作者</span>
          <strong>{credit.name}</strong>
          <span className="course-source-credit-handle">{credit.handle}</span>
        </span>
      </a>
      <span className="course-source-credit-divider" aria-hidden="true" />
      <a
        className="course-source-credit-project"
        href={credit.projectUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="course-source-credit-label">原始项目</span>
        <strong>{credit.projectName}</strong>
        <span className="course-source-credit-link-mark" aria-hidden="true">↗</span>
      </a>
    </aside>
  );
}
