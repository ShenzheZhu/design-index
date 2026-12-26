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

The website is a chronological archive, newest collection date first (YYYY-MM-DD, Asia/Shanghai). Each JSON find has a `dateAdded`; the dates for the bilingual Markdown tables are recorded by stable ID in [dates.json](collections/dates.json). The initial 73 references entered the index on 2026-12-26, as recorded in the first commit. Category and search filters apply within the date groups. Add an explicit collection date for every new entry. The expanding-cards interaction is available inside C01, rather than occupying the archive landing page.

For a new find, prepend an object with a unique C number, a name, a category (`motion`, `tools`, `homepages` or `portfolios`) and a public HTTPS URL. Add `dateAdded` for the actual collection date, `en` and `zh` for observations, `via` and `credit` for the person who shared it, and `note` for the filename in `notes/` without its extension. For an original SVG demo, set `study` to its filename in `studies/` without the extension. Use an actual, reviewed source-page screenshot as the grid preview where available: resize it for reference display, store it in `previews/`, and record its file, original source URL and capture date in [previews.json](collections/previews.json). Never publish a loading screen, sign-in page or private content. A matching symbol in [maps.svg](maps.svg) remains a clearly labeled original sketch or study fallback if no usable screenshot is available.

Run `python3 -m http.server 8000` from the repository root and visit [localhost](http://localhost:8000/). GitHub Pages serves the same files from `main`.

Screenshots are reduced reference previews provided alongside editorial observations; all original work remains the property of its respective creators. Original layout sketches and interaction studies are labeled. Each entry links to the original source.
