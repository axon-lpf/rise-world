# 歪歪塔 · 从这里到星海

《歪歪塔》是一款微信小游戏。玩家从当前位置附近的街区出发，逐块搭高，在街道、城市、云层和星海之间持续探索。

## 当前基线

- 微信小游戏工程位于 `wx-rise-world/`
- AppID 为 `wx3e3065ae28a94a11`
- 近景使用 OpenFreeMap/OpenMapTiles 的街区数据
- 远景使用 EOxCloudless 历史卫星影像
- 定位只在用户主动开启附近街区时获取一次，位置不写入游戏存档
- 地图加载失败时可以重新加载，也可以回退到离线插画

## 本地构建

```powershell
node rise-world-build.cjs
node rise-world-check.cjs
node rise-earth-check.cjs
node rise-world-milestone-check.cjs
```

构建会生成根目录的 `歪歪塔-街区版.html`。微信开发者工具需要导入 `wx-rise-world/`，项目类型选择小游戏。

## 目录说明

- `wx-rise-world/` 微信小游戏源码
- `rise-world-*.cjs` 构建和自动化检查
- `歪歪塔-街区版说明.md` 当前功能和地图数据说明
- `歪歪塔-街区版真机验收清单.md` 真机验收路径
- `歪歪塔-设计验证/` 高度旅程和物理验证材料
- `v2.0-roadmap.md` 后续迭代路线

## 许可与外部服务

地图数据、历史影像和 Rapier 运行库分别遵循各自的许可文件和服务条款。正式发布前需要复核地图域名白名单、隐私说明、地图服务许可和微信小游戏审核要求。
