# Expanding Cards

[Design Index](../README.md) / Motion

![An orange loop, a green sunburst and blue waves take turns filling the wide opening.](../studies/width-exchange.svg)

Watch the outer edge of the pink strip. It stays in place even when the blue waves open all the way.

## How It Works

In this [SVG study](../studies/width-exchange.svg), a closed strip measures 98 units and an open print measures 352. The two changing windows always share 450 units. The 10-unit gap stays fixed.

| Progress | Closing | Opening | Total |
| --- | ---: | ---: | ---: |
| Start | 352 | 98 | 450 |
| Halfway | 225 | 225 | 450 |
| End | 98 | 352 | 450 |

Compute the opening width once, then subtract it from the total to get its neighbor’s width. Both windows follow the same easing curve. Only their clipping masks change size. The circles and waves keep their proportions.

## Where I’d Try It

A wardrobe index. A narrow crop shows the texture of a coat. Dragging sideways reveals the cut. On a phone, leave enough of the next piece visible to suggest a swipe.

## Sources

[血宝石’s breakdown on Xiaohongshu](https://xhslink.com/o/AcauiSLDNb5) credits [Eduard Bodak’s original interaction](https://x.com/eduardbodak/status/2130610225723879735). The illustration above is a separate study made for this notebook.

## 中文笔记

盯着粉色窄条看，蓝色图案展开时，它的位置没动。相邻两张共用 450 个单位的可见宽度，一张收起多少，另一张就展开多少。只改变裁切窗口，图案本身保持原尺寸。

放到衣橱里，窄的时候能看见面料，展开才看清剪裁。手机上露出下一件衣服的一角，就有了往旁边滑的理由。
