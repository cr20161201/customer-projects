# 奥拼图标库

- 浏览器预览 `/icons/`，系统内引用 `icons/sprite.svg`。
- 风格参考为 Igor Sokoltsov 的 [Core Icons · Rounded Line](https://www.behance.net/gallery/255128217/Core-Icons)。库中收录奥拼工作台原有图标和为工作台绘制的新图标。
- 新图标统一使用 24 × 24 网格、1.65 px 描边、圆端点和圆转角。使用 `currentColor` 继承界面配色。优先用几何轮廓和少量内部细节表达功能，检查 16 px 和 24 px 下的辨识度。
- 扩展时给新图标添加稳定英文 ID 和中文 `title`，在预览页同步加入样例。有文字或按钮标签时将图标设为装饰性元素，纯图标按钮由按钮本身提供可访问名称。

```html
<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
  <use href="icons/sprite.svg#qc"/>
</svg>
```

用「奥拼图标库」指这个目录。业务页面用同一个 `sprite.svg`，新增图标可直接从该文件调用。
