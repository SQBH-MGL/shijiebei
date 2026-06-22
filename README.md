# 2026 世界杯实时比分看板

一个中文专业赛事看板原型，用演示数据展示 2026 世界杯 48 队赛制下的实时比分、小组积分、最佳第三名、32 强晋级名单和淘汰赛路径。

## 本地运行

```bash
npm install
npm run dev
```

## 验证

```bash
npm test
npm run build
```

## 数据源

当前版本使用本地演示数据，通过 `ScoresProvider.getSnapshot()` 提供统一数据接口。后续接入真实比分 API 时，只需要替换 provider 实现，UI 和晋级计算逻辑可以保持不变。

## 部署

项目已配置 GitHub Pages Actions workflow。合并到 `main` 后会运行测试、构建并发布 `dist`。
