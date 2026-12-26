# Eval Atlas

[团队主页](https://2485701393.github.io/eval-atlas/) · [研究目录](https://2485701393.github.io/eval-atlas/#research) · [论文索引](https://2485701393.github.io/eval-atlas/#papers)

这个私有仓库保存网站框架和组员的投稿。公开站点只接收维护者选定的发布文件。首页默认英文，可切换中文。

## 组员提交

只需新建自己的 `papers/<论文简称>/` 目录。复制 [论文模板](paper-template.json) 到这个目录并命名为 `paper.json`。可以直接用网站统一模板，也可以带上自己的静态页面、图片、视频或已有项目网址。

请看 [组员投稿指南](CONTRIBUTING.md)。每篇论文单独提交一个 Pull Request，作者无需修改首页、导航、全站脚本或收录清单。合并投稿不会自动上线。

## 维护者收录

首次使用请完整克隆私有仓库并保留 Git 历史。预览和校验使用 Python 3.9 或更高版本。发布还需要安装 esbuild 命令行工具。可以将 ESBUILD 环境变量设为其可执行文件路径。

1. 检查 Pull Request 的文件范围、展示内容、素材授权与可公开性。自制 HTML 和脚本也需审核。确认只涉及该论文目录后合并。
2. 在最新主分支运行以下命令。将 motion-bench 替换为本次论文的目录名。

```sh
git pull --ff-only
python3 atlas.py preview motion-bench
```

3. 打开命令输出的本地链接。确认论文内容后，单独收录这一版。

```sh
python3 atlas.py insert motion-bench
git diff -- collection.json
python3 atlas.py list
python3 atlas.py release
```

4. 在本地打开 `dist/index.html`，检查首页、目录和新项目，确认无其他稿件和私密材料。将 `collection.json` 的改动单独提交到私有仓库。

```sh
git add collection.json
git commit -m "Include motion-bench in Eval Atlas"
git push
```

5. 将 `dist/` **内部的发布文件**同步到 [公开仓库](https://github.com/2485701393/eval-atlas) 的 main 分支根目录。普通新增只需更新生成的 index.html 和这篇论文的新素材，保留相对路径。检查 Git 变更列表后再提交。GitHub Pages 会从这个公开仓库部署。

没有任何命令会替你推送到公开仓库。不要把整个私有仓库、`_preview/`、`paper.json`、`collection.json` 或源码 ZIP 上传到公开仓库。浏览器能够读取发布的前端脚本和所有展示素材。

## 增量更新

- `python3 atlas.py preview` 在本地还原已选版本。`python3 atlas.py preview motion-bench` 只额外展示该篇当前工作副本，并标注为草稿。预览写入 `_preview/`。
- `python3 atlas.py insert motion-bench` 只更新此篇在 `collection.json` 中的提交号。其他论文仍使用各自的原版本。后来修改同一篇时，再审核并重新执行一次即可。
- `python3 atlas.py release` 从 Git 历史读取收录清单锁定的内容。未收录目录、未声明的文件和新草稿不会进入发布包。修改清单前请保留相关 Git 历史。
- 要撤下某篇，从清单中移除对应项，重新检查并同步发布目录。若有公开素材也要在公开仓库中单独核对移除。公开 Git 历史仍可能保留过去的文件。
- 这是团队分工约定。收录清单并非 GitHub 权限边界。仅邀请受信任的组员加入私有仓库，公开仓库写入权限由维护者保留。不要在任一仓库提交密钥或受保密要求限制的原稿。

## 站点框架

`app.js` 控制路由与首页动效，`style.css` 控制统一样式，`experiments.js` 提供交互实验。根目录的 index.html 是框架入口。要查看包含组员论文的完整版本，请运行 preview 或 release。

目前的三个外部案例为 [THEval](https://arxiv.org/abs/2511.04520)、[VBench](https://arxiv.org/abs/2311.17982) 和 [MMMU](https://arxiv.org/abs/2311.16502)。短片和练习为本站制作的示意内容，数字人封面是 AI 生成的虚构成年人物。后续可由维护者在 research.js 中关闭示例展示。关闭展示不会删除已经发布的素材。
