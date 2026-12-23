# 歪歪塔 · 从这里到星海

《歪歪塔》是一款微信小游戏。玩家从当前位置附近的街区出发，逐块搭高，在街道、城市、云层和星海之间持续探索。

当前工作版为 V2.7，V2.6 对照提交为 [b277fc0](https://github.com/axon-lpf/rise-world/commit/b277fc0509fc4c5d9b2e8a969646b060dffaf273)。后续开发见 [星海歪歪塔迭代规划与验收方案](歪歪塔-设计验证/星海歪歪塔-迭代规划.md)。手机反馈记录在 [真机验收清单](歪歪塔-街区版真机验收清单.md)。

从「旅程」打开「我的星图」，可切换火星到木星、木星到土星两段航迹。每段有四处发现，可以点亮后回看。网页可从 300、320、340、360、380、395、400 块分段试玩。微信内部测试工程可用 `node rise-wechat-preview.cjs 300` 生成。正式工程沿用原存档，不指定起始高度。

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
node rise-atmosphere-check.cjs
node rise-audio-check.cjs
node rise-wx-check.cjs
node rise-orbits-check.cjs
node rise-experience-check.cjs
node rise-discovery-check.cjs
node rise-weather-check.cjs
node rise-ad-check.cjs
node rise-feel-check.cjs
node rise-journey-check.cjs
```

构建会生成根目录的 `歪歪塔-街区版.html`，直接读取并校验 `wx-rise-world/sounds/` 中的 34 个本地音效。微信开发者工具导入 `wx-rise-world/`，项目类型选择小游戏。真实天气网关与激励视频广告位默认留空，部署步骤见迭代规划第 10、11 节。

V2.1 第一轮按本局累计搭成 5、20 块各发一颗心。复活保留分数和累计进度，连搭从零开始。已保存的砖会在观景台下显示。微信端可在「旅程」单独开关震动。

太空画面使用本地生成的地球、月球、星环行星和星云纹理。地球海岸与云层经过艺术化处理，星球纹理为原创合成示意。图片加载失败时回退到矢量画面。生成脚本需要 Node 和 FFmpeg，游戏运行时无需安装。

V2.2 第一轮加入太阳系路线。地球在约 100 块出现，随后经过月球、水星、金星、火星、小行星带、木星、土星、天王星和海王星。路线与天体大小采用游戏化压缩，详见 `wx-rise-world/solar.js`。第二轮在 680～1000 块加入太阳渐远、日球层边界和系外行星的渐变。日球层为示意画面，距离按游戏压缩。

```powershell
node rise-orbits.cjs
node rise-orbits-check.cjs
```

只需重建木卫一和木卫二的球面纹理时，运行 `node rise-orbits.cjs moons`。火山喷流、冰面反光、双尾彗星和冰晶由游戏实时绘制。

在网页「试玩起点」可选择从地面到 5000 块的多个高度。正式阶段触发欢迎卡，包括第 120 块月球轨道和第 950 块系外行星。分段试玩不发放开局复活次数，也不写入正式存档。微信正式工程从已解锁的观景台或地面出发。

`rise-wx-check.cjs` 使用模拟的微信接口加载正式入口、物理引擎和音效文件。扬声器听感、系统授权弹窗和真机性能仍需在微信内验收。

## 目录说明

- `wx-rise-world/` 微信小游戏源码
- `rise-world-*.cjs` 构建和自动化检查
- `歪歪塔-街区版说明.md` 当前功能和地图数据说明
- `歪歪塔-街区版真机验收清单.md` 真机验收路径
- `歪歪塔-设计验证/` 高度旅程和物理验证材料
- [当前迭代规划](歪歪塔-设计验证/星海歪歪塔-迭代规划.md) 记录产品决策、下一步和验收标准
- `v2.0-roadmap.md` 保留早期路线和版本演变

## 许可与外部服务

地图数据、历史影像和 Rapier 运行库分别遵循各自的许可文件和服务条款。正式发布前需要复核地图域名白名单、隐私说明、地图服务许可和微信小游戏审核要求。
