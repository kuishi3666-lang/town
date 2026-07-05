# 叠城番茄钟可爱动漫风动画资源制作规范

状态：Phase 1 资源方向  
参考图：`src/assets/reference/cute-anime-lowpoly-style-board.png`

## 1. 风格目标

目标是原创的“可爱动漫感 + 低多边形 3D 小镇”，不是复制任何现成动漫、游戏或 Townscaper。画面应该像一个柔软的玩具小岛：圆润、轻松、明亮、鼓励用户继续专注。

关键词：

- 可爱但不幼稚
- 日系动漫启发但原创
- 低多边形、圆角、Q 版比例
- 软光、浅阴影、轻粒子
- 建筑像玩具模型，不像真实建筑
- 完成任务时反馈明显，但不刺眼

避免：

- 直接模仿某个动漫角色或游戏 UI
- 真实建筑比例
- 暗黑、赛博、重金属、强霓虹
- 复杂贴图和写实材质
- 过度花哨的连续签到压迫感

## 2. 第一批必须制作的资源

第一批资源不追求大而全，只覆盖 MVP 的 6 个分类和 1 个升级动作。

### 2.1 基础建筑模型

| asset_id | 中文名 | 分类 | 文件 |
| --- | --- | --- | --- |
| `study_book_house` | 书屋 | 学习 | `src/assets/models/study_book_house.glb` |
| `work_workshop` | 工坊 | 工作 | `src/assets/models/work_workshop.glb` |
| `exercise_tree` | 活力树 | 运动 | `src/assets/models/exercise_tree.glb` |
| `reading_bookshop` | 小书店 | 阅读 | `src/assets/models/reading_bookshop.glb` |
| `rest_quiet_garden` | 静谧庭院 | 休息 | `src/assets/models/rest_quiet_garden.glb` |
| `custom_color_house` | 彩色小屋 | 自定义 | `src/assets/models/custom_color_house.glb` |

### 2.2 二级升级模型

| asset_id | 中文名 | 触发 |
| --- | --- | --- |
| `study_academy_street` | 学院街 | 3 个学习建筑 |
| `work_creator_block` | 创作工坊区 | 3 个工作建筑 |
| `exercise_eco_park` | 生态公园 | 3 个运动建筑 |
| `reading_culture_street` | 阅读文化街 | 3 个阅读建筑 |
| `rest_moon_garden` | 月光花园 | 3 个休息建筑 |
| `custom_festival_block` | 彩旗街区 | 3 个自定义建筑 |

### 2.3 VFX 贴图

这些不是模型，是透明贴图或 sprite，用代码控制缩放、透明度和移动。

| asset_id | 文件 | 用途 |
| --- | --- | --- |
| `vfx_spawn_ring` | `src/assets/vfx/spawn_ring.webp` | 建筑生成时的地面光圈 |
| `vfx_sparkle_soft` | `src/assets/vfx/sparkle_soft.webp` | 完成奖励小星光 |
| `vfx_puff_soft` | `src/assets/vfx/puff_soft.webp` | 建筑落地烟雾 |
| `vfx_leaf_mint` | `src/assets/vfx/leaf_mint.webp` | 运动/生态奖励 |
| `vfx_book_page` | `src/assets/vfx/book_page.webp` | 学习/阅读奖励 |
| `vfx_upgrade_burst` | `src/assets/vfx/upgrade_burst.webp` | 今日结算升级 |

### 2.4 音效

| asset_id | 文件 | 用途 |
| --- | --- | --- |
| `sfx_focus_start` | `src/assets/sounds/focus_start.ogg` | 开始专注 |
| `sfx_task_done` | `src/assets/sounds/task_done.ogg` | 完成本轮 |
| `sfx_building_pop` | `src/assets/sounds/building_pop.ogg` | 建筑生成 |
| `sfx_upgrade` | `src/assets/sounds/upgrade.ogg` | 今日结算升级 |
| `sfx_soft_water` | `src/assets/sounds/soft_water.ogg` | 小岛环境底声，可选 |

## 3. Blender 建模规范

### 3.1 模型比例

统一以当前 Three.js 场景为基准：

- 基础建筑占地：`1 x 1`
- 基础建筑高度：`0.9 - 1.4`
- 二级建筑占地：`1.6 x 1.6`
- 二级建筑高度：`1.4 - 2.2`
- 原点放在模型底部中心：`x=0, y=0, z=0`
- 面数建议：基础建筑 `500-1500 triangles`，二级建筑 `1500-3500 triangles`

Three.js 里现在的地面是半径约 `4.8` 的圆形小岛，所以第一批建筑不要做得太宽。

### 3.2 造型语言

所有模型保持这套形状语言：

- 屋顶偏大，墙体偏矮，比例接近玩具。
- 边角要圆，但不用高细分；可以用 bevel modifier 小幅倒角。
- 门窗要大，形状简单，有动漫感。
- 可以有少量悬浮装饰：书本、彩旗、小花、灯笼、叶片。
- 不做复杂人物角色，先让建筑本身承担奖励反馈。

### 3.3 材质

优先使用纯色材质，不使用复杂贴图。

推荐材质组：

```text
mat_wall_cream
mat_roof_blue
mat_roof_coral
mat_leaf_mint
mat_wood_warm
mat_light_warm
mat_stone_soft
```

材质要求：

- Roughness 高一点，像磨砂玩具。
- 不使用金属材质。
- 不使用真实照片贴图。
- 不使用高反射玻璃。
- emissive 只用于窗户、灯、奖励点，强度很低。

### 3.4 导出设置

Blender 导出 `.glb`：

```text
Format: glTF Binary (.glb)
Include: Selected Objects
Transform: +Y Up 保持默认 glTF 兼容
Apply Modifiers: On
Materials: Export
Animations: 基础建筑关闭，地标建筑后期开启
```

导出前检查：

- 模型底部贴地。
- 原点在底部中心。
- 模型名称和文件名一致。
- 没有多余相机、灯光、隐藏参考图。
- 材质命名清楚。

## 4. 哪些动画用代码做

第一阶段不要在 Blender 里给每个建筑做关键帧动画。通用动画用代码做，所有建筑复用。

### 4.1 建筑生成动画

触发：完成一轮专注。

```text
0ms: 模型在地面下方，scale 0.2，透明度 0
120ms: 地面出现 soft ring
360ms: 模型升到地面，scale 1.08
520ms: 模型回到 scale 1.0
600ms: 星光粒子散开
```

代码控制属性：

```ts
position.y
scale
material.opacity
particle alpha
particle position
```

### 4.2 今日结算升级动画

触发：点击 `今日结算` 且满足 3 个同类建筑。

```text
0ms: 同类小建筑轻微发光
250ms: 小建筑向中心聚拢 10% 或轻微缩小
500ms: 升级光圈出现
700ms: 二级建筑从地面升起
900ms: 右侧出现中文结算文案
```

### 4.3 环境待机动画

一直运行，但要轻。

```text
小岛慢速上下浮动：幅度 0.02 - 0.04
水面轻微旋转或波动
树叶轻微摆动
窗口灯光缓慢呼吸
```

### 4.4 不建议代码外做的动画

第一版不做：

- 人物跑动
- 复杂角色表情
- 每个建筑独立关键帧
- 大量 sprite 帧动画
- 复杂骨骼绑定

## 5. 哪些动画可以做成 GLB 内置动画

后期只有地标值得做内置动画：

| 地标 | 动画 |
| --- | --- |
| 学习宫殿 | 书页展开、塔顶发光 |
| 生态塔 | 叶片慢慢伸展 |
| 灯塔港 | 灯塔光束旋转 |
| 月光花园 | 花朵轻微开放 |

这些动画在 Blender 里做关键帧，导出 `.glb` 后用 Three.js `AnimationMixer` 或 drei `useAnimations` 播放。

## 6. AI 生成图像的正确用法

AI 图像不要直接当最终 3D 资产。正确流程：

```text
AI 生成风格图
-> 选定轮廓、色彩、比例
-> Blender 重建成原创低多边形模型
-> 导出 .glb
-> 项目中用代码控制动画
```

推荐 prompt 模板：

```text
Original cute anime-inspired low-poly 3D asset for a Pomodoro city-building productivity app.
Subject: [书屋/工坊/生态树/学院街].
Toy-like proportions, rounded bevels, matte clay material, soft pastel color palette, no text, no logo, no character, no existing anime or game IP, clean orthographic three-quarter view, transparent or plain background.
```

## 7. 接入当前项目的方式

当前项目已经有 `BuildingPrimitive.tsx`，用 box/cone/cylinder 做临时模型。下一步替换方式：

1. 新建目录：

```text
src/assets/models/
src/assets/vfx/
src/assets/sounds/
```

2. 添加资源 manifest：

```ts
export const buildingAssets = {
  "study-book-house": {
    model: "/assets/models/study_book_house.glb",
    nameZh: "书屋",
    category: "study",
    level: 1,
  },
};
```

3. 用 drei `useGLTF` 加载模型。

4. 找不到模型时继续 fallback 到当前几何体，不阻塞开发。

5. 生成动画仍然放在代码里，不写死到模型文件。

## 8. 推荐制作顺序

最短路径：

1. 先做 `study_book_house.glb` 和 `exercise_tree.glb` 两个模型。
2. 接入 `useGLTF`，验证替换当前几何体。
3. 做 `spawn_ring.webp`、`sparkle_soft.webp` 两张 VFX。
4. 实现建筑生成动画。
5. 再补齐六个分类的基础建筑。
6. 做二级建筑和今日结算升级动画。
7. 最后做地标和内置 GLB 动画。

## 9. 质量检查表

每个模型交付前检查：

- 文件名符合规范。
- 原点在底部中心。
- 模型贴地，没有悬空。
- 色彩符合项目调性。
- 没有版权角色、Logo、文字。
- 面数不过高。
- 导入 Three.js 后尺寸正常。
- 在浅色背景和当前小岛上都清楚可见。

每个动画交付前检查：

- 时长短，不拖慢任务反馈。
- 不遮挡任务和计时器。
- 完成奖励明显，但不会刺眼。
- 低性能模式可以关闭粒子。
- 动画结束后状态稳定，不依赖临时 DOM。

