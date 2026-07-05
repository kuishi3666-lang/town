# 程序生成 GLB 原型资产记录

本项目当前已经有两个可运行的原创低多边形 `.glb` 原型模型，用来替换早期代码几何体：

| reward key | 模型文件 | 用途 |
| --- | --- | --- |
| `study-book-house` | `src/assets/models/study_book_house.glb` | 学习任务完成后的书屋 |
| `green-tree` | `src/assets/models/exercise_tree.glb` | 运动任务完成后的生态树 |

## 重新生成

```bash
npm run assets:models
```

生成脚本：

```text
scripts/generate-prototype-glb-models.mjs
```

这个脚本用 Three.js 程序化创建低多边形模型，并通过 `GLTFExporter` 导出二进制 `.glb`。它包含一个 Node 环境下的 `FileReader` 兼容层，所以可以直接在本地命令行运行。

## 前端接入

模型映射在：

```text
src/scene/buildingModelAssets.ts
```

渲染接入在：

```text
src/scene/BuildingPrimitive.tsx
```

`BuildingPrimitive` 的外层生成动画仍然保留，包括出生弹跳、缩放、轻微浮动和生成光环。只有内部可视模型从代码几何体优先切换为 `.glb`；没有模型映射的建筑仍然使用原来的代码几何体作为 fallback。

## 当前定位

这两个模型是“可运行原型资产”，适合 MVP 继续开发和验证交互，不是最终 Blender 手工打磨资产。后续如果要更接近可爱的动漫玩具风，可以在 Blender 里按同名文件替换模型，并保持原点在底部中心、尺寸约 `1 x 1`、材质为哑光纯色。
