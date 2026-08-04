import { useState } from "react";
import { List, ActionPanel, Action, Icon } from "@raycast/api";
import { useFetch } from "@raycast/utils";

type Relation = "ml" | "rel_syn" | "rel_ant" | "rel_trg" | "sl" | "rel_rhy";

interface DatamuseWord {
  word: string;
  score: number;
  tags?: string[]; // e.g. ["n", "adj", "f:1.234"]
  defs?: string[]; // e.g. ["n\tA wheeled vehicle..."]
}

const RELATIONS: { value: Relation; title: string; icon: Icon }[] = [
  { value: "ml", title: "Means Like (Smart Synonyms)", icon: Icon.Stars },
  { value: "rel_syn", title: "Synonyms (Strict)", icon: Icon.PlusCircle },
  { value: "rel_ant", title: "Antonyms", icon: Icon.MinusCircle },
  { value: "rel_trg", title: "Related (Trigger Words)", icon: Icon.Link },
  { value: "sl", title: "Sounds Like", icon: Icon.SpeakerOn },
  { value: "rel_rhy", title: "Rhymes", icon: Icon.Music },
];

const POS_LABEL: Record<string, string> = {
  n: "noun",
  v: "verb",
  adj: "adjective",
  adv: "adverb",
  u: "—",
};

export default function Command() {
  const [query, setQuery] = useState("");
  const [relation, setRelation] = useState<Relation>("ml");

  const trimmed = query.trim();
  const url = `https://api.datamuse.com/words?${relation}=${encodeURIComponent(
    trimmed,
  )}&md=dp&max=50`;

  const { data, isLoading } = useFetch<DatamuseWord[]>(url, {
    execute: trimmed.length > 0,
    keepPreviousData: true,
  });

  const currentRelation = RELATIONS.find((r) => r.value === relation)!;
  const results = data ?? [];

  return (
    <List
      isLoading={isLoading}
      searchText={query}
      onSearchTextChange={setQuery}
      searchBarPlaceholder="Look up a word…"
      throttle
      isShowingDetail
      searchBarAccessory={
        <List.Dropdown
          tooltip="Relation type"
          value={relation}
          onChange={(v) => setRelation(v as Relation)}
          storeValue
        >
          {RELATIONS.map((r) => (
            <List.Dropdown.Item
              key={r.value}
              title={r.title}
              value={r.value}
              icon={r.icon}
            />
          ))}
        </List.Dropdown>
      }
    >
      {trimmed.length === 0 ? (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title="Type a word to look up"
          description={`Mode: ${currentRelation.title}`}
        />
      ) : results.length === 0 && !isLoading ? (
        <List.EmptyView
          icon={Icon.QuestionMark}
          title="No results"
          description={`No ${currentRelation.title.toLowerCase()} for "${trimmed}".`}
        />
      ) : (
        results.map((word) => {
          const parts = (word.tags ?? [])
            .filter((t) => !t.startsWith("f:") && t !== "syn" && t !== "ant")
            .map((t) => POS_LABEL[t] ?? t);

          const defs = parseDefs(word.defs);

          return (
            <List.Item
              key={word.word}
              title={word.word}
              icon={currentRelation.icon}
              accessories={
                parts.length ? [{ text: parts.join(", ") }] : undefined
              }
              detail={
                <List.Item.Detail
                  markdown={renderMarkdown(word.word, defs)}
                  metadata={
                    <List.Item.Detail.Metadata>
                      <List.Item.Detail.Metadata.Label
                        title="Word"
                        text={word.word}
                      />
                      {parts.length > 0 && (
                        <List.Item.Detail.Metadata.Label
                          title="Part of speech"
                          text={parts.join(", ")}
                        />
                      )}
                      <List.Item.Detail.Metadata.Label
                        title="Score"
                        text={String(word.score)}
                      />
                      <List.Item.Detail.Metadata.Separator />
                      <List.Item.Detail.Metadata.Link
                        title="Open externally"
                        text="PowerThesaurus"
                        target={`https://www.powerthesaurus.org/${encodeURIComponent(
                          word.word,
                        )}/synonyms`}
                      />
                    </List.Item.Detail.Metadata>
                  }
                />
              }
              actions={
                <ActionPanel>
                  <Action
                    title="Look Up This Word"
                    icon={Icon.MagnifyingGlass}
                    onAction={() => setQuery(word.word)}
                  />
                  <Action.CopyToClipboard
                    content={word.word}
                    shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
                  />
                  <Action.Paste
                    content={word.word}
                    shortcut={{ modifiers: ["cmd", "shift"], key: "v" }}
                  />
                  <Action.OpenInBrowser
                    title="Open in PowerThesaurus"
                    url={`https://www.powerthesaurus.org/${encodeURIComponent(
                      word.word,
                    )}/synonyms`}
                    shortcut={{ modifiers: ["cmd"], key: "o" }}
                  />
                </ActionPanel>
              }
            />
          );
        })
      )}
    </List>
  );
}

// Datamuse returns defs as "pos\tdefinition" strings.
function parseDefs(
  defs: string[] | undefined,
): { pos: string; text: string }[] {
  if (!defs) return [];
  return defs.map((d) => {
    const [pos, ...rest] = d.split("\t");
    return { pos: POS_LABEL[pos] ?? pos, text: rest.join("\t") };
  });
}

function renderMarkdown(
  word: string,
  defs: { pos: string; text: string }[],
): string {
  let md = `# ${word}\n\n`;
  if (defs.length === 0) {
    md += "_No definition available from Datamuse._";
    return md;
  }
  for (const d of defs) {
    md += `**${d.pos}** — ${d.text}\n\n`;
  }
  return md;
}
