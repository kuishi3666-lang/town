# 叠城番茄钟 Tauri 阶段说明

## 目标

把 Web MVP 包装成 Windows 优先的桌面程序，并补齐正常程序能力：托盘、通知、本地 SQLite、文件导入导出和安装包。

## 技术选择

- Tauri v2
- Rust stable
- `@tauri-apps/plugin-sql` with SQLite
- `@tauri-apps/plugin-notification`
- `@tauri-apps/plugin-fs`

## 桌面功能

- 系统托盘：显示主窗口、开始/暂停专注、退出程序。
- 系统通知：专注完成、休息结束、今日目标完成。
- SQLite：tasks、focus_sessions、reward_tokens、building_instances、settings。
- 文件系统：导出 JSON 备份、导入 JSON 备份、保存城市截图。

## 数据迁移原则

TypeScript 类型是第一版 schema 来源。进入 Tauri 阶段时，用 SQLite migration 固化字段，避免直接存一整个 JSON blob。

## 风险

- Windows 通知在开发模式下显示名称和图标可能不稳定，最终必须用安装包验证。
- 用户机器需要安装包而不是裸 exe 才能获得更稳定的通知体验。
- SQLite schema 必须和导入导出格式保持兼容。
- Tauri 移动端不是第一阶段目标。

## 验收

- Windows 安装包可运行。
- 应用离线可用。
- 关闭窗口后可从托盘恢复。
- 专注完成后系统通知弹出。
- 任务、城市、奖励重启后保留。
