# 叠城番茄钟当前交付文档

最后更新：2026-07-05  
项目路径：`D:\betheone\ui\p5s\town-pomodoro-mvp`  
建议新窗口工作目录：`D:\betheone\ui\p5s\town-pomodoro-mvp`  
当前形态：Vite + React + TypeScript + Three.js / React Three Fiber 本地 Web 原型  
当前预览地址：`http://127.0.0.1:5173/`

## 1. 新窗口接手建议

建议后续新开 Codex 窗口继续。当前线程已经经过多轮迭代，功能上下文较长，继续压缩后容易把“设置抽屉 / 城市档案 / 番茄钟核心 / 美术资源后置”这些边界混淆。

新窗口可以直接使用下面这段开场：

```text
请先阅读 D:\betheone\ui\p5s\town-pomodoro-mvp\docs\handoff\2026-07-05-town-pomodoro-current-handoff.md，然后从“下一阶段推进顺序”开始继续做。先不要大改视觉，优先完善设置系统持久化和城市档案增强。
```

重要目录边界：

- 不要从 `D:\betheone\ui\p5s` 当作项目根目录运行项目命令。
- 实际项目根目录是 `D:\betheone\ui\p5s\town-pomodoro-mvp`。
- 当前目录没有 `.git` 仓库元数据，`git status` 会失败；交接时以文件路径和测试命令为准。

建议继续使用的技能/工作方式：

- 前端功能修改：先写/改测试，再实现。
- UI 调整：沿用现有卡片半径、低压小岛、工具型信息密度，不要先做大 landing page。
- 完成前验证：至少跑 `npm test`；影响打包或 E2E 流程时再跑 `npm run build` 和 `npm run e2e`。

## 2. 当前产品定位

这个项目不是普通番茄钟，而是“专注行为驱动城市成长”的本地应用原型。

核心循环：

1. 用户创建任务，选择分类。
2. 开始番茄钟或完全沉浸模式。
3. 完成专注后生成建筑或记录沉浸成果。
4. 建筑出现在 3D 小岛上。
5. 同类基础建筑可以合成升级。
6. 用户可以自主摆放、旋转、删除建筑。
7. 完成后复盘会进入历史统计。
8. 城市档案展示长期成果，设置抽屉调整规则。

当前设计方向：

- 可爱、明亮、低压、低多边形小岛城市。
- 功能框架优先，美术资源后期统一替换。
- 不要过早做完整商业 App 包装，先把番茄钟、历史、设置、档案、城市反馈跑通。

## 3. 当前已完成功能

### 3.1 任务系统

已完成：

- 创建任务。
- 选择任务分类。
- 设置预计番茄数。
- 选择当前任务。
- 删除任务。
- 任务完成番茄数累积。
- 完成数达到预计数后任务标记为 done。

主要文件：

- `src/tasks/taskTypes.ts`
- `src/tasks/TaskEditor.tsx`
- `src/tasks/TaskList.tsx`
- `src/tasks/TaskList.test.tsx`
- `src/app/appReducer.ts`

### 3.2 番茄钟核心

已完成：

- 标准专注计时。
- 短休息、长休息。
- 长休息间隔规则。
- 暂停、继续、完成、放弃本轮。
- 用时间戳补偿 tick 延迟。
- 页面标题显示计时状态。
- 浏览器通知辅助。
- 完成专注后建议下一步休息。

当前设置入口：

- 计时时长设置已经从右侧常驻面板移出。
- 现在通过右上角“设置”按钮打开独立设置抽屉。

主要文件：

- `src/timer/timerEngine.ts`
- `src/timer/TimerPanel.tsx`
- `src/timer/TimerPanel.test.tsx`
- `src/notifications/timerNotifications.ts`
- `src/notifications/timerNotifications.test.ts`

### 3.3 完全沉浸模式

已完成：

- “完全沉浸模式”是正向计时。
- 30 分钟、1 小时、2 小时、3 小时分别对应更高等级建筑。
- 未满 30 分钟时只保存沉浸记录，不生成建筑。
- 达到沉浸档位时预留提示音槽位。

奖励档位：

- 30 分钟：Lv.1
- 1 小时：Lv.2
- 2 小时：Lv.3
- 3 小时：Lv.4

主要文件：

- `src/rewards/rewardRules.ts`
- `src/timer/TimerPanel.tsx`
- `src/settings/SettingsPanel.tsx`

### 3.4 完成后复盘

已完成：

- 专注/沉浸完成后弹出复盘窗口。
- 用户可选择 1-5 评分。
- 用户可填写本轮备注。
- 用户可选择下一步：开始休息、继续下一轮、结束今天。
- 复盘结果进入历史面板。

主要文件：

- `src/review/SessionReviewModal.tsx`
- `src/review/SessionReviewModal.test.tsx`
- `src/timer/timerEngine.ts`
- `src/app/appReducer.ts`

### 3.5 专注历史与复盘

已完成：

- 历史面板在岛屿下方展示。
- 用扇形/甜甜圈图显示每天学习、工作、休息等分类占比。
- 显示本周概览：本周专注、平均评分、复盘率、最佳日。
- 显示本周重心：按分类占比排序。
- 显示任务复盘列表。
- 显示最近完成记录、评分和备注。
- 休息时间被归入 rest 分类。

主要文件：

- `src/history/focusReview.ts`
- `src/history/FocusReviewPanel.tsx`
- `src/history/focusReview.test.ts`
- `src/history/FocusReviewPanel.test.tsx`

### 3.6 3D 城市和建筑

已完成：

- 3D 小岛场景。
- 初始岛屿上只保留树木类装饰，避免旧建筑穿模。
- 专注完成后生成建筑。
- 支持 GLB 模型显示。
- 学习初始模型已替换为用户提供 GLB 的压缩预览版：
  - 源文件：`Meshy_AI__0704154219_texture.glb`
  - 运行使用：`src/assets/models/Meshy_AI__0704154219_texture.preview.glb`
- 支持建筑选中。
- 支持拖拽摆放。
- 支持网格吸附和自动摆放。
- 支持旋转。
- 支持删除已有建筑。
- 合成后的大建筑可以选择拆回子建筑，或删除大建筑和子建筑。

主要文件：

- `src/scene/CityScene.tsx`
- `src/scene/BuildingPrimitive.tsx`
- `src/scene/buildingModelAssets.ts`
- `src/city/cityEngine.ts`
- `src/city/dailySettlement.ts`
- `src/city/BuildingList.tsx`

### 3.7 建筑合成

已完成：

- 同类基础建筑三合一。
- 支持手动选择可合成候选。
- 合成后隐藏子建筑。
- 删除大建筑时可选择：
  - 拆回子建筑。
  - 连同子建筑一起删除。

主要文件：

- `src/city/dailySettlement.ts`
- `src/city/cityEngine.ts`
- `src/city/BuildingList.tsx`
- `src/app/appReducer.ts`

### 3.8 设置抽屉

当前状态：

- 右上角“设置”按钮已经绑定真实功能。
- 设置不再常驻右侧栏。
- 点击“设置”会打开右侧设置抽屉。
- 设置抽屉内包含：
  - 专注分钟。
  - 短休分钟。
  - 长休分钟。
  - 长休间隔。
  - 恢复默认。
  - 通知状态/通知请求入口。
  - 沉浸奖励档位说明。

主要文件：

- `src/settings/SettingsDrawer.tsx`
- `src/settings/SettingsPanel.tsx`
- `src/settings/SettingsDrawer.test.tsx`
- `src/settings/SettingsPanel.test.tsx`
- `src/ui/Shell.tsx`

### 3.9 城市档案

当前状态：

- 右上角“城市档案”按钮已经绑定真实功能。
- 点击后打开右侧城市档案抽屉。
- 档案抽屉展示：
  - 总专注分钟。
  - 总专注轮数。
  - 活跃天数。
  - 城市建筑数量。
  - 完成任务数量。
  - 本周专注。
  - 本周复盘率。
  - 总休息分钟。
  - 长期时间重心。
  - 建筑图鉴。
  - 导出数据入口。

主要文件：

- `src/archive/cityArchive.ts`
- `src/archive/CityArchiveDrawer.tsx`
- `src/archive/cityArchive.test.ts`
- `src/archive/CityArchiveDrawer.test.tsx`
- `src/ui/Shell.tsx`

### 3.10 音频

已完成：

- 背景音乐 1-10 已接入。
- 文件位置：`src/assets/audio/background/`
- 对应代码：`src/audio/audioAssets.ts`
- 当前音乐面板可以选择背景音乐、播放/暂停、调节音量。

当前仍待完善：

- 背景音乐选择和音量还没有持久化到 AppState/localStorage。
- 提示音槽位已预留，但实际提示音资源尚未填充：
  - `focus-start`
  - `focus-complete`
  - `break-complete`
  - `tier-unlocked`

提示音素材建议格式见：

- `src/assets/audio/cues/README.md`

### 3.11 背景和场景素材预留

已完成：

- 背景资源目录已预留：
  - `src/assets/backgrounds/`
- 资源格式说明已写入：
  - `src/assets/backgrounds/README.md`

建议后期准备：

- 天空盒：六张 `webp` / `jpg` / `png`。
- 等距天空图：`hdr` / `exr` / `webp` / `jpg` / `png`。
- 2D 背景板：`webp` 或 `png`，建议 1920x1080 或 2560x1440。
- 动态覆盖层：`webm` 或优化后的 sprite sheet。
- 3D 环境道具：优化后的 `glb` / `gltf`。

## 4. 数据和状态结构

核心状态在：

- `src/app/appTypes.ts`
- `src/app/appReducer.ts`
- `src/app/seedState.ts`

重要状态包括：

- `tasks`：任务列表。
- `sessions`：专注、休息、沉浸记录。
- `rewards`：完成专注生成的奖励 token。
- `city`：建筑列表、摆放位置、合成关系。
- `timerSettings`：专注/休息时长。
- `pendingBreakKind`：完成专注后的休息建议。
- `pendingReviewSessionId`：完成后需要复盘的 session。
- `lastRewardMessage`：完成奖励提示。
- `lastPlacementUndo`：摆放撤销状态。

持久化：

- 使用 localStorage。
- 入口：
  - `src/storage/localPersistence.ts`
  - `src/storage/exportImport.ts`
- 支持 JSON 导入导出。

注意：

- 新增 AppState 字段时必须同步更新：
  - `src/app/appTypes.ts`
  - `src/app/seedState.ts`
  - `src/storage/exportImport.ts`
  - 相关 reducer 测试。

## 5. 当前验证状态

最近一次验证命令结果：

```powershell
npm test
```

结果：通过，`24` 个测试文件，`97` 个测试。

```powershell
npm run build
```

结果：通过。  
仍有 Vite chunk size warning，原因主要是音频文件和 GLB 模型资源较大。

```powershell
npm run e2e
```

结果：通过，`5` 个 Playwright 测试。

当前 E2E 覆盖：

- 创建任务并生成建筑。
- 手动合成建筑并拆回子建筑。
- 通过右上角设置抽屉修改番茄钟时长。
- 完成专注后查看历史复盘。
- 右上角城市档案和设置抽屉均可打开/关闭。

截图验证产物：

- `artifacts/settings-drawer-topbar.png`
- `artifacts/topbar-archive-settings.png`
- `artifacts/settings-history-enhancement.png`
- `artifacts/session-review-modal.png`
- `artifacts/session-review-history.png`

## 6. 已知问题和技术债

### 6.1 资源体积

当前构建会出现 chunk size warning。

主要原因：

- 背景音乐文件较大。
- `Meshy_AI__0704154219_texture.preview.glb` 仍约 12 MB。
- JS 主包包含 Three.js / React Three Fiber 等较重依赖。

后续建议：

- 音频按需加载，不要全部静态 import。
- GLB 使用统一压缩流程。
- 场景模型按类型懒加载。
- 研究 Vite 代码分割或资源 manifest。

### 6.2 音频设置未持久化

当前背景音乐选择、播放状态和音量在 `AudioControlPanel` 内部 state 中，不在 AppState。

下一阶段应把它迁移到：

- `AppState.audioSettings`
- localStorage/exportImport 归一化
- 设置抽屉中的声音设置区

### 6.3 提示音资源留白

当前提示音槽位有配置，但 `url` 是 `null`。  
实际资源后续填入 `src/assets/audio/cues/`，再在 `audioAssets.ts` 里 import。

### 6.4 背景和昼夜场景还未实现

当前背景资源目录已有 README，但场景没有昼夜、星空、天气、太阳移动等环境动画。

建议先做设置项和资源接口，再批量替换素材。

### 6.5 城市档案还不能反向控制城市

当前档案只是统计和图鉴展示。  
下一步应支持点击图鉴项：

- 过滤对应建筑。
- 在 3D 岛上高亮对应建筑。
- 可选：定位镜头到建筑聚落。

### 6.6 没有真实应用打包

当前还是本地 Web 原型。  
后续可选路线：

- PWA：最轻，适合快速本地应用化。
- Tauri：桌面包体小，适合长期做个人应用。
- Electron：生态成熟但体积大。

建议先不要进入打包，先把设置、档案、素材和性能边界稳定。

## 7. 下一阶段推进顺序

### 阶段 1：完善设置系统持久化

目标：设置抽屉成为真正的全局控制中心。

建议任务：

1. 新增 `AppState.audioSettings`：
   - selectedTrackId
   - volume
   - musicEnabled
   - cueEnabled
2. `AudioControlPanel` 改为受控组件。
3. 将声音设置移动或同步到 `SettingsDrawer`。
4. 设置抽屉新增：
   - 背景音乐选择。
   - 音量。
   - 提示音开关。
   - 自动开始休息开关。
   - 完成专注后是否强制复盘开关。
5. 更新：
   - `seedState.ts`
   - `appTypes.ts`
   - `exportImport.ts`
   - reducer tests
   - E2E 设置流程。

建议先写测试：

- 修改音乐选择后刷新仍保留。
- 修改音量后刷新仍保留。
- 关闭提示音后完成专注不触发提示音播放逻辑。

### 阶段 2：增强城市档案

目标：城市档案不仅看统计，还能管理城市成果。

建议任务：

1. 建筑图鉴筛选：
   - 全部。
   - 学习。
   - 工作。
   - 运动。
   - 阅读。
   - 休息。
   - 自定义。
2. 图鉴按等级筛选：
   - Lv.1
   - Lv.2
   - Lv.3
   - Lv.4
3. 点击图鉴项：
   - 设置 `selectedBuildingId`。
   - 高亮对应建筑。
   - 可选：让相机轻微靠近。
4. 档案增加月度视图：
   - 本月总专注。
   - 本月活跃天。
   - 本月最高分类。
   - 本月建筑增长。

建议先写测试：

- `buildCityArchive` 能按分类和等级汇总。
- `CityArchiveDrawer` 点击图鉴项会调用 `onSelectCatalogEntry`。
- App 接入后点击图鉴能选择对应建筑。

### 阶段 3：番茄钟核心体验继续完善

目标：让它更像真正可用的番茄钟，而不是只会计时和生成建筑。

建议任务：

1. 自动休息策略：
   - 完成专注后可选择自动开始短休息/长休息。
   - 设置里控制是否启用。
2. 休息记录策略：
   - 当前休息不生成建筑是合理的。
   - 建议保留为历史占比，不生成建筑。
   - 如果后续要有视觉反馈，可以让休息时间影响环境，而不是生成建筑。例如：云、花、光效、天气恢复。
3. 每日目标：
   - 今日目标番茄数。
   - 今日达成提示。
   - 连续天数。
4. 中断处理：
   - 放弃本轮时可选择原因。
   - 历史里显示中断但不计入建筑。
5. 手动补录：
   - 后期可允许补录专注记录，但先不要做，避免影响奖励公平性。

### 阶段 4：UI 视觉重构

目标：在功能框架稳定后统一换 UI 和美术。

建议方向：

- 第一屏仍然是实际工具，不做营销 landing。
- 中央 3D 岛是主视觉。
- 左侧任务、右侧工具、底部历史这套结构可以保留。
- 顶部只保留高频入口：城市档案、设置。
- 设置和档案都用抽屉，减少右侧常驻拥挤。
- 历史面板可做成更清晰的“本周仪表盘 + 每日扇形图”。

不要在这个阶段之前大量重写样式，否则功能迭代会反复破坏视觉。

### 阶段 5：美术资源统一替换

建议准备的资源：

建筑模型：

- 格式：`glb` 优先。
- 每个模型建议压缩后控制在 0.5-3 MB，重要地标可稍大。
- 每个模型统一朝向、原点、比例。
- 最好按分类准备：
  - 学习建筑 4-8 个。
  - 工作建筑 4-8 个。
  - 运动/自然建筑 4-8 个。
  - 阅读建筑 4-8 个。
  - 休息/庭院建筑 4-8 个。
  - 自定义彩色建筑 4-8 个。

场景资源：

- 白天天空。
- 黄昏天空。
- 夜晚星空。
- 太阳/月亮简单模型或贴图。
- 云层或天气覆盖层。
- 水面/雾气/萤火虫等可选轻量效果。

音频资源：

- 背景音乐已经有 10 首。
- 仍需要短提示音：
  - 专注开始。
  - 专注完成。
  - 休息完成。
  - 沉浸达标。
- 建议格式：`ogg`，0.2-1.5 秒，无开头静音。

## 8. 新窗口不要做的事

短期内不建议：

- 不要立刻重写整个 App 架构。
- 不要立刻进入 Electron/Tauri 打包。
- 不要把休息也强行生成建筑。
- 不要把设置重新放回右侧常驻栏。
- 不要删除已有测试。
- 不要直接改 `dist/` 产物。
- 不要把所有 GLB 和音频继续静态全量 import 扩大下去。

## 9. 运行和验证命令

安装依赖：

```powershell
cd D:\betheone\ui\p5s\town-pomodoro-mvp
npm install
```

启动开发服务：

```powershell
npm run dev
```

打开：

```text
http://127.0.0.1:5173/
```

常规验证：

```powershell
npm test
npm run build
npm run e2e
```

如果 5173 已经有服务：

- Playwright 配置会复用已有服务。
- 手动启动时如果端口冲突，可换端口，但需要同步 Playwright 或浏览器地址。

## 10. 推荐的新窗口第一件事

建议新窗口先做：

**设置系统持久化 + 声音设置并入设置抽屉。**

理由：

- 当前设置抽屉已经独立，入口清晰。
- 声音设置仍散在 `AudioControlPanel` 内。
- 这一步能把“设置 = 应用规则”的产品结构稳定下来。
- 后续美术资源、背景音乐、提示音、场景开关都可以顺着这个结构接入。

第一阶段完成标准：

- 右侧不再需要单独的音乐面板，或音乐面板只保留简化播放控件。
- 设置抽屉能调整并持久化音乐选择、音量、提示音开关。
- 刷新页面后设置仍然保留。
- JSON 导出导入包含这些设置。
- `npm test`、`npm run build`、`npm run e2e` 通过。
