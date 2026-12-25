# 青简（Qingjian）

> 一卷书香，慢渡时光

青简是一款 **无广告、无账号、数据仅保存在本机** 的个人 Android 小说阅读器。  
基于开源项目 [Legado](https://github.com/LegadoTeam/legado)（GPL-3.0）修改

- 包名：`com.qingjian.novel`
- 版本：`1.0.0`
- 支持：Android 8.0+（minSdk 26）

## 功能

- **书城首页**：品牌头图、男频 / 女频切换、搜索入口、标签筛选、3 列书格、换一批、热门推荐、必读好书；3 列书格点书卡跨书源搜索，热门推荐 / 必读好书为书源实时榜单（12 小时缓存、断网展示最近一次榜单、点书卡直达详情、「更多」进入完整榜单页）
- **书架 / 阅读器**：Legado 原生书架、TXT / EPUB 导入、翻页与滚动、字号行距、亮度调节（Aa 界面）、5 套阅读配色（默认 / 羊皮纸 / 护眼 / 浅粉 / 青绿）+ 夜间模式、听书、书签、目录、缓存下载
- **书源管理**：首次启动自动导入 **1744 条**本地书源（启用 654 条）；支持搜索、勾选、启用 / 禁用、批量删除、导入、调试、检测失效
- **我的**：我的书签、阅读记录、我的书源、数据备份、清理缓存（实时统计）、深色模式、分享软件；齿轮进入 Legado 完整设置页
- **其他**：RSS 订阅、替换净化、词典规则、WebDAV 备份、TXT 目录规则、定时任务
- **Android 原生操作**：仅保留手机触控与音量键翻页等移动端交互，已移除鼠标滚轮 / 键盘翻页、Web 服务、MCP 服务等 PC 端功能
- **纯净化**：无广告 SDK、无统计埋点、无 Firebase/GMS、无账号、无上游自动更新

## 目录结构

- `app/`：Android 应用源码与资源
- `prototype/`：青简 UI 交互原型（HTML / CSS / JS，可直接用浏览器打开 `prototype/index.html`）
- `release/`：本地签名构建产物（不提交进 Git，可发布到 GitHub Releases）
- `.github/workflows/ci.yml`：GitHub Actions（Debug 构建、`v*` tag 自动签名构建并发布 Release）

## 检查更新

- 应用启动后每 24 小时自动检查一次 GitHub 最新 Release；也可在「我的」或「关于」中手动点击「检查更新」。
- 有新版本时会展示更新日志，点击「立即更新」后通过系统下载并安装 APK。
- 推送 `v*` tag（如 `v1.0.0`）会触发工作流，构建并发布资产 `qingjian-<version>.apk`。
- 工作流签名需要在本仓库配置 GitHub Secrets：`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`。
- 为保证应用内可直接覆盖升级，GitHub Actions 使用的 keystore 必须与手机上已安装的版本一致。

## 构建

环境要求：JDK 21、Android SDK（platform 36）、Gradle wrapper 8.14.4。

> 本机 Gradle 依赖镜像配置在 `settings.gradle`（阿里云）；`gradle.properties` 中因 KSP 跨盘增量问题关闭了 `ksp.incremental`。

```bash
# Windows（JDK 21）
set JAVA_HOME=E:\Codeing\JDK21
gradlew.bat :app:assembleDebug

# Release（R8）
gradlew.bat :app:assembleRelease
```
```
打包命令
.\gradlew.bat :app:assembleRelease --console=plain
```

Release 产物默认未签名，可本地签名后安装：

```bash
zipalign -p -f 4 app/build/outputs/apk/app/release/app-app-release-unsigned.apk qingjian-unsigned-aligned.apk
apksigner sign --ks %USERPROFILE%\.android\debug.keystore --ks-pass pass:android --key-pass pass:android \
  --ks-key-alias androiddebugkey --out qingjian-1.0.0.apk qingjian-unsigned-aligned.apk
```

模拟器调试：`lilt35` AVD，端口 `5560`（不要影响其他模拟器）。

## 主要改动（相对 Legado 基线）

- 包名 `com.qingjian.novel`、应用名「青简」、新图标（自适应图标 + 启动页）、金色主题默认色
- 替换默认资产：`bookSources.json`、`txtTocRule.json`、`rssSources.json`、`httpTTS.json`、`readConfig.json`、`themeConfig.json`、字体、阅读背景
- 新增 `assets/home/` 书城数据（男频 456 / 女频 379，含标签与封面）
- 新增 `ui/main/home/`（书城首页 `HomeFragment` + 适配器）；新增 `HomeRanking`（热门推荐 / 必读好书实时榜单、主备书源、12 小时本地缓存与断网兜底）
- `MainActivity` 改为 3 Tab（书城 / 书架 / 我的）；`ThemeBottomNavigationVIew` 新图标
- 重写 `ui/main/my/MyFragment`（原型样式）+ 新增 `ui/settings/SettingsActivity`、`SettingsFragment`
- `DefaultData` 首次启动自动导入内置书源；`ThemeConfig` 金墨默认色与深浅切换修正
- 移除 Firebase/GMS 与 google-services 配置；移除上游更新检查、首启帮助/日志/本地密码弹窗

## 许可

本项目基于 Legado（GNU General Public License v3.0）修改，整体遵循 **GPL-3.0**，详见根目录 `LICENSE`。
