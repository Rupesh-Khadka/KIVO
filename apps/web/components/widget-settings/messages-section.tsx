import { GREETING_MAX_LENGTH } from "@kivo/shared/widget";
import { MessageCircleQuestionIcon } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { FieldDescription } from "@/components/ui/field";
import { SettingsRow, SettingsSection } from "./settings-section";

export function MessagesSection({
  greeting,
  questions,
  onGreetingChange,
}: {
  greeting: string;
  questions: readonly string[];
  onGreetingChange: (greeting: string) => void;
}) {
  return (
    <SettingsSection
      id="messages"
      title="Messages"
      description="What visitors see when they open the widget."
    >
      <SettingsRow
        label="Greeting"
        htmlFor="greeting"
        description="The first message in every conversation. It's shown even while the agent is off."
      >
        <Textarea
          id="greeting"
          rows={3}
          className="min-h-20"
          maxLength={GREETING_MAX_LENGTH}
          aria-describedby="greeting-count"
          value={greeting}
          onChange={(event) => onGreetingChange(event.target.value)}
        />
        <p
          id="greeting-count"
          className="text-muted-foreground ml-auto text-xs tabular-nums"
        >
          {greeting.length}/{GREETING_MAX_LENGTH}
        </p>
      </SettingsRow>

      <SettingsRow
        label="Suggested questions"
        description="Generated from your knowledge base and updated whenever it changes. Visitors can tap one before they've typed anything."
      >
        {questions.length === 0 && (
          <FieldDescription>
            None yet. They appear once your knowledge base has a source.
          </FieldDescription>
        )}
        <ul className="ring-foreground/10 flex flex-col divide-y rounded-lg ring-1 empty:hidden">
          {questions.map((question) => (
            <li
              key={question}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm"
            >
              <MessageCircleQuestionIcon
                className="text-muted-foreground size-4 shrink-0"
                aria-hidden
              />
              {question}
            </li>
          ))}
        </ul>
      </SettingsRow>
    </SettingsSection>
  );
}
