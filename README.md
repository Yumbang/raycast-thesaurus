# Thesaurus (Datamuse) — Raycast Extension

Look up synonyms, antonyms, related words, rhymes, and homophones from inside
Raycast, powered by the free [Datamuse API](https://www.datamuse.com/api/) (no
API key required).

## Features

- Six relation modes: Means Like, Strict Synonyms, Antonyms, Related (Trigger
  Words), Sounds Like, Rhymes
- Detail panel with definitions (when available) and part-of-speech metadata
- Actions: look up the selected word again (`↩`, the default), copy to clipboard
  (`⌘⇧C`), paste into front-most app (`⌘⇧V`), open word in PowerThesaurus (`⌘O`)
- Last-used relation mode is remembered

## Local install (developer mode)

Requires Node.js 20+ and the Raycast app.

```bash
cd raycast-thesaurus
npm install
npm run dev
```

`npm run dev` keeps a watcher running and registers the extension with your
local Raycast instance. As long as the dev process is running, the command
shows up in Raycast and reloads on file changes.

To unregister, stop the dev process and run the **Manage Extensions** command
in Raycast to remove it, or just leave it — it'll disappear once `dev` exits
unless you run `ray build` and install it permanently.

## Tweak ideas

- Replace `https://api.datamuse.com/words?` with the Merriam-Webster Thesaurus
  endpoint if you want richer definitions and examples (requires a free API
  key + a `preferences` field in `package.json`).
- Add more modes via Datamuse query params — e.g. `rel_jjb` (adjectives that
  often describe this noun), `rel_jja` (nouns this adjective often describes),
  `topics=` for topic-biased results.
- Replace `icon.png` with anything you like (512×512 PNG).

## Datamuse query reference

| Mode | Param | Notes |
|------|-------|-------|
| Means Like | `ml` | Semantic match. Usually the best default. |
| Synonyms | `rel_syn` | WordNet strict synonyms. Smaller, more precise. |
| Antonyms | `rel_ant` | WordNet antonyms. |
| Related | `rel_trg` | Words that "trigger" the input (associative). |
| Sounds Like | `sl` | Phonetic similarity. |
| Rhymes | `rel_rhy` | Perfect rhymes. |

Full docs: https://www.datamuse.com/api/
