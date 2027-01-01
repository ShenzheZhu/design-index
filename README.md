# Design Index

[Browse Design Index ↗](https://shenzhezhu.github.io/design-index/) · [中文 ↗](https://shenzhezhu.github.io/design-index/?lang=zh)

I collect details I want to remember when I sit down to design. A caption that lines up with a book spine. A strip of cards that opens without nudging its neighbors.

[![Three geometric prints trade width while the four outer strips stay still.](studies/width-exchange.svg)](notes/width-exchange.md)

[How the cover moves](notes/width-exchange.md) · [Save a reference](https://github.com/ShenzheZhu/design-index/issues/new?template=reference.yml) · [Browse the inbox](https://github.com/ShenzheZhu/design-index/issues)

## Notebook

| | Note | Detail |
| --- | --- | --- |
| [C05](https://shenzhezhu.github.io/design-index/#C05) | [A layout tool with three decisions](notes/exhibition-format.md) | Write within a shared print format. |
| [C04](https://shenzhezhu.github.io/design-index/#C04) | [The ghost under the grid](notes/letterform-ghost.md) | Reference geometry stays separate from editable material. |
| [C03](https://shenzhezhu.github.io/design-index/#C03) | [A scrollbar in miniature](notes/scroll-index.md) | How does Rauno Freiberg show where you are in a row of posters? |
| [C02](https://shenzhezhu.github.io/design-index/#C02) | [One image, four print treatments](notes/print-effects.md) | Which details survive a change in texture? |
| [C01](https://shenzhezhu.github.io/design-index/#C01) | [Expanding cards](notes/width-exchange.md) | Two windows share a fixed width. |

## Collections

**[A · Personal homepages](collections/homepages.md)** · 20 sites

Start with [Sonja Zagermann](https://www.sonja-zagermann.ch/) and [Laurel Schwulst](https://laurelschwulst.com/). Look at the distance between a picture and its caption, then the distance to the next picture.

**[B · Portfolio layouts](collections/portfolios.md)** · 50 sites

Try [Studio Mut](https://www.studiomut.com/) and [Studio FAX](https://www.studiofax.co.uk/) for two ways to fit a lot of work into a narrow strip.

<details>
<summary>中文索引</summary>

[横向滚动与刻度](notes/scroll-index.md#中文笔记) · [卡片展开](notes/width-exchange.md#中文笔记) · [印刷质感](notes/print-effects.md#中文笔记) · [个人主页 20 例](collections/homepages.md#中文笔记) · [作品集排版 50 例](collections/portfolios.md#中文笔记)

每个网站有一个固定编号。比如 A14 是 Sonja Zagermann，A18 是 Laurel Schwulst。看到喜欢的设计，可以[先存链接](https://github.com/ShenzheZhu/design-index/issues/new?template=reference.yml)，有空再补观察。提交的内容会公开。

</details>

## Adding a Find

[Open a public issue](https://github.com/ShenzheZhu/design-index/issues/new?template=reference.yml) with a short title and a source link. One detail you noticed is enough. English and Chinese are both welcome.

For a longer entry, copy the [note template](notes/template.md) and link it from the notebook above. Credit the original creator and the person who shared the work. Link to third-party media at its source.

## Editing the Index

The site reads the two bilingual Markdown tables above and [finds.json](collections/finds.json) directly. An issue stays in the inbox until someone adds it to the index.

The website is a visual archive grouped by documented original year. Collection dates are retained as ingestion metadata (not shown or used for browsing): each JSON find has a `dateAdded` (YYYY-MM-DD, Asia/Shanghai), and the dates for bilingual Markdown tables are recorded by stable ID in [dates.json](collections/dates.json). Add an explicit collection date for every new entry. The expanding-cards interaction is available inside C01, rather than occupying the archive landing page.

For a new find, prepend an object with a unique C number, a name, a public HTTPS URL, and evidence-based discipline and style metadata. Older records may also retain their legacy category. Add `dateAdded` for the actual collection date, `en` and `zh` for observations, `via` and `credit` for the person who shared it, and `note` for the filename in `notes/` without its extension. For an original SVG demo, set `study` to its filename in `studies/` without the extension. Use an actual, reviewed source-page screenshot as the grid preview where available: resize it for reference display, store it in `previews/`, and record its file, original source URL and capture date in [previews.json](collections/previews.json). Never publish a loading screen, sign-in page or private content. A matching symbol in [maps.svg](maps.svg) remains a clearly labeled original sketch or study fallback if no usable screenshot is available.

Run `python3 -m http.server 8000` from the repository root and visit [localhost](http://localhost:8000/). GitHub Pages serves the same files from `main`.

Screenshots are reduced reference previews provided alongside editorial observations; all original work remains the property of its respective creators. Original layout sketches and interaction studies are labeled. Each entry links to the original source.

## Faceted classification and timeline

The main index groups work by its **documented original year** (not domain registration, a creator's birth or the date of our collection). Timeline orders documented work oldest to newest or newest to oldest; unknown dates stay in their own group. The collection date is retained in data for ingestion history and is not displayed or used as an era.

[Taxonomy](collections/taxonomy.json) is the shared bilingual controlled vocabulary: disciplines, styles, formats, discovery-resource types and domain-specific tag groups. A reference can have several disciplines and styles. Within one facet, selections are OR; across facets they are AND. Style describes curatorial visual characteristics, not necessarily a historical movement. Normalize synonyms via `styleAliases`, and add vocabulary only for meaningful distinctions. Use source evidence; omit unknown values. The primary controls are Category and Style; More exposes formats, source families, creator, year range and appropriate specialized tags. Existing A/B references use metadata from [facets.json](collections/facets.json). For C finds place metadata directly in `finds.json`. Do not create duplicate works just because they span disciplines.

For new entries use a unique stable ID, `disciplines` (array of taxonomy IDs), `styles`, `formats`, `resourceTypes`, `facets` (map from group ID to value arrays), and `creator` where known. Preserve `dateAdded` internally. When the relevant version is dated by a credible source, use `originalDate: {"year": 2021, "kind": "project", "source": "https://…"}`; allowed kinds are project, launch, version and documented. A live website's documented update is not automatically its original launch. Never infer dates from domain creation or footer copyright; leave absent if the version cannot be dated. Old `category` values remain supported for legacy links, but new disciplines do not have to fit those four categories. `via` and `credit` preserve discovery attribution; resourceTypes describe evidenced discovery sources, not guessed provenance. Timeline counts in this index are not evidence of historical style popularity.
