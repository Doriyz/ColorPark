# Colorpark 色彩公园

轻量级的 **color walk 打卡** 应用：用一张「灵感图」提取目标色彩，外出收集对应色彩照片，完成后导出可分享的长图海报。

个人兴趣项目，以 [MIT 许可证](LICENSE) 开源。

## 产品定位

- 上传喜欢的图片作为灵感来源，应用从图中提取 **4–8 种** 主体颜色作为该项目的「目标色彩」。
- 可手动删减、排序（及可选替换）目标色。
- 外出时针对某一未完成颜色上传色彩照片（单颜色最多 **9 张**）。
- 全部目标色完成后，项目标记为完成，可导出含品牌与版式设计的 **长图海报**，便于在微信、小红书等平台分享。

## 产品边界（MVP）

- **纯本地**：无后端、无登录、无云同步、无社区。
- 数据仅保存在本机；删除应用或换设备可能导致数据丢失（首页底部有提示文案）。

## 技术栈

| 类别 | 选型 |
|------|------|
| 框架 | React Native、Expo、TypeScript |
| 路由 | Expo Router |
| 图片 | expo-image-picker、expo-image、expo-media-library |
| 状态 | Zustand |
| 持久化 | AsyncStorage（当前版本不使用 SQLite） |
| 颜色提取 | react-native-image-colors + 产品规则（去重、合并、饱和度等） |
| 其他 | uuid、react-native-view-shot（导出相关）等 |

## 本地开发

**环境要求**：Node.js、npm 或兼容包管理器；iOS 需 Xcode，Android 需 Android Studio。

```bash
npm install
npx expo start
```

常用脚本（见 `package.json`）：

- `npm start` — 启动 Expo 开发服务器  
- `npm run ios` / `npm run android` — 在模拟器或真机运行（需对应原生环境）  
- `npm run web` — Web 预览（若已配置）

## 仓库结构（概览）

```
app/                 # Expo Router 页面与布局
components/          # 通用 UI、色板行、海报（ProjectPoster）等
features/projects/   # 项目领域模型
features/colors/     # 颜色提取、命名、处理管线
store/               # Zustand 全局状态
hooks/               # 如持久化 hydrate
utils/               # 存储、ID 等
constants/           # 存储 key、数量限制等
types/               # TypeScript 类型
```

## 核心页面（信息架构）

1. **项目列表** — 进行中 / 已完成分组、新建项目、底部本地存储提示。  
2. **创建项目** — 选图、自动色板、手动调整颜色与顺序、确认创建。  
3. **项目详情** — 灵感图、色板与完成度、按颜色分组的照片、「上传完成颜色」流程。  
4. **完成 / 导出** — 完成反馈、长图预览、保存相册、分享引导。

## 数据模型（概念）

- **Project**：id、标题、灵感图 URI、时间戳、状态、颜色列表等。  
- **ProjectColor**：id、hex、名称、排序、是否完成、照片列表等。  
- **ColorPhoto**：id、本地 URI、创建时间。

具体类型见 `types/` 与 `features/projects/model.ts`。

## 许可证

本项目在 **MIT License** 下发布，详见仓库根目录 [`LICENSE`](LICENSE)。使用或分发时请保留版权声明。

若你希望改用 **Apache-2.0**、**GPL-3.0** 等其它协议，可自行替换 `LICENSE` 并同步修改本段说明。
