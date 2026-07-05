# V0.3 手动摆放、基础资产与反馈设计

## 目标

在 V0.2 的三合一闭环上增加三个能力：用户可调整建筑摆放，补齐 6 类基础建筑 GLB，加入生成和升级反馈的 VFX 与轻量音效。

## 用户摆放

第一版不做复杂 3D 拖拽，采用稳定的面板控制：

1. 建筑完成后仍自动生成一个合理初始位置。
2. 右侧新增“摆放建筑”面板，默认选中最新建筑。
3. 用户可以选择任意建筑，并使用方向按钮微调位置。
4. 用户可以旋转建筑。
5. 用户可以把建筑拉回当天第一座建筑周围，或恢复自动位置。

这样能先让用户控制布局，又避免 3D 射线拾取、拖拽碰撞、摄像机控制冲突在早期拉高复杂度。

## 基础 GLB

补齐 6 类基础建筑：

| reward key | 模型文件 |
| --- | --- |
| `study-book-house` | `study_book_house.glb` |
| `green-tree` | `exercise_tree.glb` |
| `workshop` | `workshop.glb` |
| `bookshop` | `bookshop.glb` |
| `quiet-garden` | `quiet_garden.glb` |
| `color-house` | `color_house.glb` |

这些仍是程序生成的原创低多边形原型资产，不是最终 Blender 手工资产。

## VFX 与音效

- 生成反馈：保留现有生成光圈，增加更明显的短时星光。
- 升级反馈：最近升级建筑显示更强光环和升级闪光。
- 音效：生成建筑播放轻量 `building_pop.wav`，升级播放 `upgrade.wav`。

## 验证

- 单元测试覆盖建筑移动、旋转、自动复位。
- 单元测试覆盖 6 类基础 reward key 均映射到 `.glb`。
- 资产脚本生成 6 个 `.glb` 和 2 个 `.wav`。
- 构建和 Playwright smoke 测试必须通过。
