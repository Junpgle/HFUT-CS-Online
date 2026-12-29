import { formatUpdateTimestamp, type CourseUpdate } from '../lib/courseHistory';
import './UpdateHistoryList.css';

interface Props {
  records: CourseUpdate[];
  id: string;
  showSources?: boolean;
}

/** 课程与章节共用的更新记录列表：同一份提交数据，只按视图决定是否附带来源。 */
export default function UpdateHistoryList({ records, id, showSources = true }: Props) {
  return (
    <ol className="update-history-list" id={id}>
      {records.map((record) => (
        <li className="update-history-item" key={record.sha}>
          <div className="update-history-item-meta">
            <time dateTime={record.date}>{formatUpdateTimestamp(record.date)}</time>
            <span>{record.author}</span>
            {showSources && record.sources.length > 0 && (
              <span className="update-history-source">{record.sources.join(' · ')}</span>
            )}
          </div>
          <a
            className="course-update-link update-history-record-link"
            href={record.url}
            target="_blank"
            rel="noreferrer"
            title={record.message}
          >
            {record.message}
          </a>
        </li>
      ))}
    </ol>
  );
}
