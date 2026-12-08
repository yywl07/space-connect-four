# 美术资源放这里

把美工导出的 PNG 放在这个目录，并保持下面文件名：

- `board-layer.png`
- `slot-empty.png`
- `piece-red.png`
- `piece-blue.png`

如果暂时没有某张图，可以不放，页面会继续使用 CSS 占位效果。

接入位置在：

- `../styles.css` 顶部的 `:root`

示例：

```css
:root {
  --board-layer-image: url("./assets/board-layer.png");
  --piece-red-image: url("./assets/piece-red.png");
  --piece-blue-image: url("./assets/piece-blue.png");
  --slot-empty-image: url("./assets/slot-empty.png");
}
```
