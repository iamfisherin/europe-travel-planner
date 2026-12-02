# 德国与奥地利湖区旅行手账

适合部署到 Vercel 的独立网页版本。行程以萨尔茨堡为湖区大本营，包含路线、准备清单、物品、穿搭、天气和当地注意事项。

## 在本机预览

需要 Node.js 22.13 或更新版本。

```powershell
npm install
npm run dev
```

打开终端显示的本机网址。发布前可运行 `npm run build` 检查能否生成网站。

## 上传 GitHub

最简单的方式是安装并登录 GitHub Desktop，然后选择 **File → Add local repository**，选中本文件夹。如果提示尚未创建仓库，按提示创建。接着选择 **Publish repository**，可选择私有仓库。不要把 `node_modules`、`dist` 或 `.env` 文件上传；这些已在 `.gitignore` 中排除。

也可以在 GitHub 上新建一个空仓库，然后在本文件夹运行：

```powershell
git remote add origin https://github.com/你的用户名/仓库名.git
git push -u origin main
```

## 部署 Vercel

1. 登录 [Vercel](https://vercel.com/)，选择 **Add New → Project**。
2. 连接 GitHub，导入上一步发布的仓库。
3. 确认 Framework Preset 为 **Vite**、Build Command 为 `npm run build`、Output Directory 为 `dist`。本项目无需环境变量。
4. 选择 **Deploy**。完成后，Vercel 会显示一个 `*.vercel.app` 网址。后续推送到 GitHub，会自动重新部署。

## 数据和图片说明

网页的预设行程随代码发布。你在网页上新加的清单、笔记、费用、上传图片等保存在当前浏览器的 IndexedDB 中；它们不会自动同步到其他设备，也不会在 GitHub 和 Vercel 上公开。清除网站数据可能使这些本机记录消失。若以后需要手机与电脑同步，可再接入云端数据库。

网页自带的风景照片和素材来源见 [PHOTO_CREDITS.md](PHOTO_CREDITS.md)。
