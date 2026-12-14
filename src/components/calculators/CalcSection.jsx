import { useEffect } from "react";
import { registerSection, slugify, useSections, useTextStyle } from "./text/textStyleStore";
import ChatSection from "./text/ChatSection";
import StoriesSection from "./text/StoriesSection";
import QuestSection, { QuestProgress } from "./text/QuestSection";

// A written section on a calculator or verdict page ("What is X", "How is
// it calculated"), drawn in the page type's style (see useTextStyle):
//  - chat:    the heading is your question; paragraphs are answer bubbles
//             that type in as you scroll.
//  - stories: a colourful card per section, tapped through one paragraph at
//             a time.
//  - quest:   sections are levels on a path, ticked off as you read, with
//             XP and confetti at the end.
// Every style keeps every word in the prerendered HTML.
export default function CalcSection({ title, children }) {
  const style = useTextStyle();
  const id = slugify(title);
  const { sections } = useSections();
  useEffect(() => registerSection(id, title), [id, title]);

  const levels = sections.filter((x) => x.kind === "section");
  const index = levels.findIndex((x) => x.id === id);
  const first = index === 0;
  const props = { id, title, index, total: levels.length };

  return (
    <>
      {first && style === "quest" && <QuestProgress />}
      {style === "stories" ? (
        <StoriesSection {...props}>{children}</StoriesSection>
      ) : style === "quest" ? (
        <QuestSection {...props}>{children}</QuestSection>
      ) : (
        <ChatSection {...props}>{children}</ChatSection>
      )}
    </>
  );
}
