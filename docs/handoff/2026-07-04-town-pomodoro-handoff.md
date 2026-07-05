# 叠城番茄钟项目交付文档

最后更新：2026-07-04  
项目路径：`D:\betheone\ui\p5s\town-pomodoro-mvp`  
当前形态：本地 Vite + React + TypeScript + Three.js / React Three Fiber 原型程序

## 1. 项目定位

这个项目的核心目标是把番茄钟的“完成任务”转化成可见的正反馈：

- 完成一次专注任务后，生成一个建筑或生态物件。
- 同一天同类任务生成的建筑会围绕初始建筑形成聚落。
- 同类建筑满足规则后可以“三合一”升级，低级建筑消失，生成更高级建筑。
- 学习、运动、创作、阅读、休息、自定义等不同任务路线，对应不同城市主题成长。
- 视觉方向是可爱、明亮、低压、游戏化的卡通小岛城市，而不是纯工具型番茄钟。

重要边界：

- 不建议直接复制 Townscaper 的原始美术资产或商业资源。
- 可以参考它的视觉感受：柔和色彩、积木式聚落、海面、小岛、明亮天空、轻量动画。
- 运行时资源要优先使用自己制作、AI 辅助制作、开源 CC0、或明确可商用授权的资产。

## 2. 当前完成状态

当前程序已经具备“番茄钟 + 城市奖励”的主体框架，已经不是单纯设计稿。

已完成：

- 任务创建、选择、删除。
- 番茄钟专注开始、完成。
- 完成专注后生成奖励建筑。
- 建筑显示在 3D 小岛场景里。
- 当天同类建筑按“三合一”规则合成升级。
- 同一天新增建筑会在同类建筑周围聚集，而不是简单堆在一个点。
- 建筑支持鼠标拖拽。
- 建筑拖拽支持隐形网格吸附。
- 靠近其他建筑时会自动对齐，形成聚落感。
- 支持撤销上一次摆放。
- 选中建筑后有信息浮层，显示类型、等级、来源任务、坐标。
- 支持手机触屏拖拽。
- 主题成长路线已经建立，按不同任务类型推进。
- 有基础生成光圈、升级闪光和轻量音效。
- 状态保存到 localStorage。
- 支持 JSON 导入导出。

最近验证结果：

- `npm test` 通过，当前测试数为 44 个。
- `npm run build` 通过。
- `npm run e2e` 通过。
- 由于 GLB 和截图参考资源较大，构建时会出现 chunk 体积警告，这是性能优化问题，不是构建失败。

## 3. 如何运行

进入项目目录：

```powershell
cd D:\betheone\ui\p5s\town-pomodoro-mvp
```

安装依赖：

```powershell
npm install
```

启动开发服务器：

```powershell
npm run dev
```

常用验证命令：

```powershell
npm test
npm run build
npm run e2e
```

常见打开地址：

```text
http://127.0.0.1:5178/
```

如果端口变化，以终端里 Vite 输出的 Local 地址为准。

## 4. 技术架构

当前推荐继续沿用这个路线：

- 前端框架：React
- 语言：TypeScript
- 构建工具：Vite
- 3D 场景：Three.js + React Three Fiber + Drei
- 测试：Vitest + Testing Library
- 端到端验证：Playwright
- 本地桌面化方向：后续可接 Tauri

不建议现在马上转 Unity 或 Unreal。原因是这个项目既有番茄钟、任务管理、数据保存、设置、导入导出，又有轻量 3D 城市奖励。React + Three.js 更适合先把“正常程序功能”和“游戏化表现”打磨到可用，再考虑是否迁移到更重的游戏引擎。

## 5. 关键文件

主要应用入口：

- `src/app/App.tsx`：主界面、整体状态连接、音效触发。
- `src/app/appReducer.ts`：全局状态变更逻辑。
- `src/app/appTypes.ts`：全局状态和 action 类型。
- `src/app/seedState.ts`：初始演示数据。

任务与番茄钟：

- `src/tasks/TaskEditor.tsx`：新增任务。
- `src/tasks/TaskList.tsx`：任务列表、选择、删除。
- `src/tasks/taskTypes.ts`：任务类型定义。
- `src/timer/TimerPanel.tsx`：番茄钟面板。
- `src/timer/timerEngine.ts`：计时状态和专注会话逻辑。

奖励与城市：

- `src/rewards/rewardRules.ts`：任务完成后生成什么奖励。
- `src/city/cityEngine.ts`：建筑生成、自动摆放、拖拽吸附、靠近对齐。
- `src/city/cityTypes.ts`：城市和建筑数据结构。
- `src/city/dailySettlement.ts`：每日三合一升级规则。
- `src/themes/themeProgress.ts`：主题成长路线。

3D 场景和资源：

- `src/scene/CityScene.tsx`：小岛、水面、建筑交互、拖拽、选中态、VFX。
- `src/scene/BuildingPrimitive.tsx`：建筑模型渲染入口。
- `src/scene/buildingModelAssets.ts`：建筑 GLB 资源映射。
- `src/scene/externalDecorAssets.ts`：外部装饰 GLB 资源映射。
- `src/assets/external-glb/`：外部 GLB 模型资源。
- `src/assets/sounds/`：音效资源。

数据持久化：

- `src/storage/localPersistence.ts`：localStorage 保存。
- `src/storage/exportImport.ts`：JSON 导入导出。

## 6. 当前资源清单

当前使用的外部 GLB 主要来自 Quaternius Medieval Village Pack，授权记录在资源目录 README 中，目前用途是先把粗糙几何体替换成可用的低多边形建筑。

建筑资源目录：

```text
src/assets/external-glb/quaternius-medieval-village/
```

当前已有：

- `bell_tower.glb`
- `blacksmith.glb`
- `fantasy_barracks.glb`
- `fantasy_house_a.glb`
- `fantasy_house_b.glb`
- `fantasy_house_c.glb`
- `fantasy_inn.glb`
- `fantasy_sawmill.glb`
- `fantasy_stable.glb`
- `gazebo.glb`
- `mill.glb`
- `well.glb`

当前音效：

- `src/assets/sounds/building_pop.wav`
- `src/assets/sounds/upgrade.wav`

当前主要建筑映射在 `src/scene/buildingModelAssets.ts`：

- `study-book-house`：学习基础建筑。
- `green-tree`：运动或生态路线基础物件。
- `workshop`：创作路线基础建筑。
- `bookshop`：阅读路线基础建筑。
- `quiet-garden`：休息路线基础物件。
- `color-house`：自定义路线基础建筑。
- `study-academy-street`：学习升级建筑。
- `workshop-district`：创作升级建筑。
- `eco-park`：运动升级建筑。
- `culture-street`：阅读升级建筑。
- `quiet-court`：休息升级建筑。
- `custom-district`：自定义升级建筑。

## 7. 动画、美术、音频资源格式和可替换性

### 7.1 建筑模型

推荐格式：

- 首选：`.glb`
- 可用：`.gltf`，但需要同时管理贴图和 bin 文件，目录容易散。
- 可作为源文件：`.blend`、`.fbx`、`.max`、`.maya`、`.c4d`
- 不优先：`.obj`，通常缺少材质、层级和动画信息，需要额外整理。

是否能替换：

- 可以替换。
- 当前最直接的替换位置是 `src/scene/buildingModelAssets.ts`。
- 把新 `.glb` 放进 `src/assets/external-glb/你的资源包名/`，然后在 `buildingModelAssets.ts` 里 import 并改对应 key 的 `url`、`displayScale`、`displayOffset`。

替换难度：

- 同类型静态 GLB：低。
- 比例差异很大的 GLB：中，需要调 `displayScale` 和 `displayOffset`。
- 带复杂骨骼或动画的 GLB：中到高，需要增加动画播放逻辑。
- 多材质高面数建筑：中到高，可能影响加载性能。

模型质量要求：

- 低多边形或中低面数，适合浏览器实时渲染。
- 单个基础建筑建议 1 MB 到 3 MB 以内，越小越好。
- 贴图尽量内嵌到 GLB。
- 模型原点最好在底部中心。
- 模型底面要平，不然摆在小岛上会悬空或陷入地面。
- 风格要统一：明亮、卡通、柔和、低压，不要混入写实废墟、暗黑、赛博、现代高楼。

### 7.2 岛屿、地基、水面

当前实现方式：

- 岛屿、水面、光环等主要是 `CityScene.tsx` 里的代码几何体和材质。
- 不是外部 GLB。
- 这就是为什么现在底部小岛替换起来不是简单换一个文件。

推荐格式：

- 岛屿地基：`.glb`
- 岛屿贴图：`.png` 或 `.webp`
- 水面法线贴图：`.png`
- 水花、泡沫贴图：透明 `.png` 或 `.webp`

是否能替换：

- 可以替换，但比替换建筑复杂。
- 如果改成 GLB 岛屿，需要同时调整：
  - 建筑可摆放半径。
  - 拖拽平面高度。
  - 相机视角。
  - 建筑生成点。
  - 水面位置和大小。

建议路线：

1. 短期继续用代码水面，加水色、反射、泡沫和轻量动画。
2. 中期用一个低多边形 `.glb` 岛屿替换代码地基。
3. 后期做多岛屿、桥、台阶、码头、水波反射。

### 7.3 建筑生成动画

当前实现方式：

- 主要是代码动画。
- 例如建筑出现时的缩放、上浮、生成光圈、粒子闪烁。
- 使用 React Three Fiber、Drei、`useFrame` 和 Three.js 材质实现。

可用资源格式：

- 程序动画：不需要文件，直接写代码。
- 粒子贴图：透明 `.png` 或 `.webp`
- 序列帧：一组透明 `.png`，或合成 sprite sheet。
- 透明视频：`.webm`，适合复杂但固定的特效。
- UI Lottie：`.json`，适合界面动效，不适合直接放进 3D 世界。

是否能替换：

- 可以增强或替换。
- 如果只是换光圈、星星、烟雾、闪光，推荐用贴图或 sprite sheet。
- 如果要“建筑从地面弹出来、旋转落位、变形升级”，继续用代码动画更可控。

注意：

- 普通 `.glb` 建筑不能自动替代生成 VFX。
- 除非这个 GLB 本身就是一个特效模型，并且你为它写播放逻辑。

### 7.4 建筑升级动画

当前实现方式：

- 三合一结算后，低级建筑消失，生成高级建筑。
- 升级时有闪光和音效。

推荐资源格式：

- 闪光贴图：透明 `.png` 或 `.webp`
- 粒子贴图：透明 `.png`
- 升级光柱：代码材质或透明 `.webm`
- 升级后的建筑：`.glb`
- 如果高级建筑有动画：带 animation clips 的 `.glb`

是否能替换：

- 可以替换。
- 建筑本体替换在 `buildingModelAssets.ts`。
- 闪光和光圈替换需要改 `CityScene.tsx` 的 VFX 部分。

后续可以增加：

- 三个低级建筑飞向中心。
- 中心出现合成光圈。
- 低级建筑淡出。
- 高级建筑弹出。
- 成就浮层显示“学习街区已升级”。

### 7.5 角色、宠物、NPC

当前状态：

- 当前没有角色或 NPC 系统。

推荐格式：

- 静态角色：`.glb`
- 简单动画角色：带动画 clips 的 `.glb`
- 2D UI 头像：透明 `.png` 或 `.webp`

是否能替换：

- 当前没有替换入口，因为还没有这个功能。
- 后续可以新增 `src/scene/Character.tsx` 或 `src/scene/Pet.tsx`。

建议不要太早做角色系统。先把番茄钟、任务、城市成长、建筑摆放打磨好。

### 7.6 UI 插画和图标

推荐格式：

- 图标：优先用 lucide-react。
- 品牌插画：`.png`、`.webp` 或 SVG。
- 背景图：`.webp` 优先，体积更小。

是否能替换：

- 可以替换。
- UI 图标当前主要用 lucide-react，建议继续保持一致。
- 大型插画不要直接塞进首屏，避免和 3D 场景争夺视觉中心。

### 7.7 音效

当前格式：

- `.wav`

推荐格式：

- 短音效首选：`.wav`
- 网页体积优化：`.ogg` 或 `.mp3`
- 循环环境音：`.ogg` 或 `.mp3`

是否能替换：

- 可以替换。
- 当前音效位置是 `src/assets/sounds/`。
- 当前引入位置在 `src/app/App.tsx`。

建议音效清单：

- `focus_start.wav`：开始专注。
- `focus_complete.wav`：番茄钟完成。
- `building_pop.wav`：建筑生成。
- `upgrade.wav`：三合一升级。
- `drag_pick.wav`：拿起建筑，可选。
- `drag_place.wav`：放下建筑，可选。
- `undo.wav`：撤销摆放，可选。
- `ui_click.wav`：轻量点击，可选。
- `ambient_water.ogg`：水面环境底声，可选，必须提供关闭开关。

音效质量要求：

- 单个短音效建议 0.2 秒到 1.2 秒。
- 不要太刺耳。
- 音量要统一。
- 不要使用有版权风险的游戏原声音效。
- 环境音一定要可关闭，否则会干扰番茄钟使用。

## 8. 自己下载素材时应该选什么格式

如果资源网站提供多种格式，优先级如下：

1. 有 `.glb`：直接下载 `.glb`。
2. 没有 `.glb` 但有 Blender：下载 `.blend`，用 Blender 导出 `.glb`。
3. 没有 Blender 但有 `.fbx`：下载 `.fbx`，用 Blender 导入后导出 `.glb`。
4. 只有 `.obj`：可以用，但优先级低，材质和贴图经常要手动整理。
5. `.max`、`.maya`、`.c4d`：除非你有对应软件，否则不优先。
6. 预览 `.png` 只能当参考图，不能当 3D 模型使用。

如果你看到类似这些下载项：

- `OBJ_7187.rar`
- `MAYA_7187.rar`
- `MAX_7187.rar`
- `FBX_7187.rar`
- `C4D_7187.rar`
- `Blend_7187.rar`

优先选择：

1. `Blend_7187.rar`
2. `FBX_7187.rar`
3. `OBJ_7187.rar`

最终仍然建议统一导出成 `.glb` 再放进项目。

## 9. 推荐素材清单

为了接近“可爱卡通小岛城镇”效果，后续需要分批补齐这些资源。

第一批，最重要：

- 学习基础小屋 `.glb`
- 运动生态树或小公园 `.glb`
- 创作工坊 `.glb`
- 阅读书店 `.glb`
- 休息花园 `.glb`
- 自定义彩色小屋 `.glb`
- 学习升级建筑，例如学院街区或塔楼 `.glb`
- 运动升级建筑，例如生态公园 `.glb`
- 小岛地基 `.glb` 或改良水面贴图
- 生成音效 `.wav`
- 升级音效 `.wav`

第二批，增强游戏感：

- 桥、码头、栏杆、台阶 `.glb`
- 水井、树、路灯、花盆、长椅 `.glb`
- 水面泡沫贴图 `.png`
- 光圈贴图 `.png`
- 星星粒子贴图 `.png`
- 任务完成 UI 动效 `.json` 或代码动画
- 建筑升级 UI 弹窗插画 `.png` 或 `.webp`

第三批，后期再做：

- 宠物或小人 `.glb`
- 角色待机动画 `.glb`
- 节日主题建筑 `.glb`
- 主题皮肤包 `.glb` + `.png` + `.wav`
- 背景天空盒 `.hdr` 或 `.jpg`

## 10. 替换模型的标准流程

推荐每次只替换一类资源，避免同时改太多导致问题难排查。

流程：

1. 下载或制作模型源文件。
2. 在 Blender 中检查比例、原点、材质、贴图。
3. 导出 `.glb`。
4. 放入项目资源目录，例如：

```text
src/assets/external-glb/custom-pack/my_study_house.glb
```

5. 在 `src/scene/buildingModelAssets.ts` 中新增 import：

```ts
import myStudyHouseUrl from "../assets/external-glb/custom-pack/my_study_house.glb?url";
```

6. 修改对应建筑 key：

```ts
"study-book-house": {
  id: "custom-my-study-house",
  label: "My Study House",
  url: myStudyHouseUrl,
  author: "custom",
  license: "your-license",
  sourceUrl: "your-source-url",
  displayScale: 0.45,
  displayOffset: [0, 0, 0],
}
```

7. 启动 `npm run dev` 检查大小和位置。
8. 如果悬空或陷入地面，调 `displayOffset`。
9. 如果过大或过小，调 `displayScale`。
10. 运行 `npm test` 和 `npm run build`。

## 11. 如果要支持用户自己导入 GLB

当前还没有“用户在界面里上传 GLB 替换建筑”的功能，但可以做。

推荐功能设计：

- 设置页增加“模型管理”。
- 用户选择一个建筑类型，例如学习小屋。
- 上传 `.glb` 文件。
- 预览模型。
- 调整缩放、Y 轴高度、旋转。
- 保存到 IndexedDB。
- 渲染时优先使用用户自定义模型，没有则回退到内置模型。

需要新增的技术点：

- 文件选择器：`<input type="file" accept=".glb,.gltf">`
- 本地存储大文件：IndexedDB
- 模型临时预览：`URL.createObjectURL`
- 自定义资源配置：保存 scale、offset、rotation
- 错误处理：文件太大、格式错误、模型无 mesh、贴图缺失

不建议把用户上传的 GLB 存进 localStorage。localStorage 容量小，且不适合二进制模型。

## 12. 后续开发路线

建议下一阶段先做程序功能，再做大规模美术替换。原因是美术资源会不断变化，如果交互和数据结构没定，反复接模型会浪费时间。

### V0.6 中文文本和核心番茄钟完善

目标：

- 修复所有中文乱码和不自然文本。
- 增加暂停、继续、放弃本轮。
- 增加短休息、长休息。
- 增加今日专注统计。
- 删除任务时加确认或撤销提示。

建议验证：

- `npm test`
- `npm run build`
- 桌面和手机尺寸截图检查。

### V0.7 任务系统升级

目标：

- 支持编辑任务。
- 支持归档任务。
- 支持任务颜色和图标。
- 支持任务目标，例如每天 3 个番茄钟。
- 支持按任务查看历史建筑。

### V0.8 主题成长反馈

目标：

- 完成一定目标后弹出主题解锁提示。
- 学习路线解锁学院、塔楼、书街。
- 运动路线解锁公园、树、生态设施。
- 创作路线解锁工坊、画室、展台。
- 阅读路线解锁书店、图书馆。
- 休息路线解锁花园、温泉、静心庭院。

### V0.9 用户自定义模型导入

目标：

- 用户可以导入自己的 `.glb` 替换某类建筑。
- 支持预览、缩放、位置调整。
- 支持恢复默认模型。
- 支持导出和导入模型配置。

### V1.0 视觉和性能打磨

目标：

- 更精细的小岛、水面、天空和泡沫。
- 模型 lazy loading。
- GLB 资源按需加载，降低首屏包体。
- 音量设置。
- 动画开关。
- Tauri 桌面版打包。

## 13. 已知风险和难点

美术资源一致性：

- 网上找到的 GLB 风格差异很大，混用后容易显得粗糙。
- 最好固定 1 到 2 个资源包风格，或自己用 Blender 统一材质和颜色。

模型比例：

- 不同作者的 GLB 比例差异很大。
- 需要为每个模型配置 `displayScale` 和 `displayOffset`。

动画 GLB：

- 当前静态 GLB 已可渲染。
- 如果导入带动画的 GLB，仍需要增加 `AnimationMixer` 或 Drei 的 `useAnimations` 播放逻辑。
- 也就是说“带动画的模型文件”不是放进去就自动动。

性能：

- GLB 多了以后首屏包体会变大。
- 后续需要 lazy loading、资源压缩、按主题加载。

中文编码：

- Windows PowerShell 有时会让终端输出中文乱码。
- 这不一定代表网页本身乱码。
- 但代码里确实需要做一次中文文本审计，确保 UI 文案都是正常中文。

版权：

- 不能使用 Townscaper 原始模型、贴图、音频。
- 不要使用来源不明的商业游戏资源。
- 下载资源时要保存授权说明和来源链接。

## 14. 下一次新对话建议开场

可以把下面这段直接发给 Codex：

```text
请继续开发 D:\betheone\ui\p5s\town-pomodoro-mvp 这个项目。先阅读 docs/handoff/2026-07-04-town-pomodoro-handoff.md，理解当前状态、资源格式、可替换性和后续路线。当前我希望先做 V0.6：中文文本审计、番茄钟暂停/继续/放弃、短休息/长休息、今日专注统计，并保持现有 3D 建筑摆放和三合一升级逻辑不破坏。完成后运行 npm test、npm run build、npm run e2e。
```

如果下一次重点是美术替换，可以这样开场：

```text
请继续开发 D:\betheone\ui\p5s\town-pomodoro-mvp 这个项目。先阅读 docs/handoff/2026-07-04-town-pomodoro-handoff.md。我已经准备了一批 GLB 模型，请帮我把它们接入到 src/scene/buildingModelAssets.ts，并调整 displayScale/displayOffset，让它们在 3D 小岛上大小合适、风格统一，同时不要破坏现有拖拽、吸附、三合一升级和音效逻辑。
```

## 15. 当前最推荐的下一步

如果目标是“认真打磨成一个既像游戏又像正常程序的产品”，下一步不要急着继续找更多 GLB，而是先做：

1. 中文文本审计。
2. 完整番茄钟流程：开始、暂停、继续、放弃、完成、休息。
3. 今日统计和连续反馈。
4. 删除、编辑、归档任务。
5. 主题解锁提示。
6. 再做用户自定义 GLB 导入。

原因是：美术可以不断替换，但任务、专注、奖励、城市成长这条主循环必须先稳定。主循环稳定后，再接更精美的建筑、小岛和水面，效果会更明显。
