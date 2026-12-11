# Repository Agent Instructions

## All-course authoring is component-first

Before changing content, homework, online questions, demos, search, navigation, routes, progress, attachments, or page UI for ANY course registered in src/courses/registry.ts, any /quiz/:slug course, any future course, or shared course infrastructure, read and follow:

- .agents/skills/hfut-course-authoring/SKILL.md

This skill is mandatory for all course-authoring work, including new course creation and shared course infrastructure. Search the existing component catalog and inspect actual Props and call sites before creating a new component or CSS interaction. Preserve the documented route, anchor, query-parameter, browser-history, search-origin, and scroll-restoration contracts. Reuse the existing data contracts, shared renderers, progress stores, search builders, and course-specific content pipelines.

Do not duplicate PracticeCard, QuizCard, DemoPlayer, Sections, HtmlContent, TopBar, Sidebar, MobileDrawer, SearchBox, question-book, progress-confirmation, report, or AI-entry behavior. Preserve stable section anchors, question IDs, paper IDs, and progress keys.

For /net, determine whether content belongs to the default slide-review view, supplement view, or historical-original view before editing. For /algo, treat the current src/content modules as maintained content and do not run the historical migration script unless its missing source inputs have been restored and verified.
