# 叠城番茄钟 MVP

一个中文本地 Web 原型：用任务和番茄钟驱动低多边形 3D 城市成长。后续可以包装为 Tauri 桌面程序。

## 运行

```powershell
cd D:\betheone\ui\p5s\town-pomodoro-mvp
npm install --registry=https://registry.npmjs.org/
npm run dev
```

打开 `http://127.0.0.1:5173/`。

## 验证

```powershell
npm test
npm run build
npm run e2e
```

## 当前范围

- 中文任务创建
- 专注计时与手动完成本轮
- 完成任务生成建筑
- 3D 小岛和低多边形建筑
- 今日结算升级
- localStorage 保存
- JSON 导入导出

## 资源与动画

- 可爱动漫低多边形风格板：`src/assets/reference/cute-anime-lowpoly-style-board.png`
- 动画资源制作规范：`docs/cute-anime-animation-asset-pipeline.md`
- 模型目录：`src/assets/models/`
- VFX 目录：`src/assets/vfx/`
- 音效目录：`src/assets/sounds/`
