# 提交一篇论文

每次只改自己的目录。例如提交 MotionBench 时，将文件放在 `papers/motion-bench/`。不要修改网站公共文件或其他组员的目录。下文的名称和示例网址仅供演示，请换成实际内容。

## 投稿仓库与迁移

仓库转移到 M2Eval 后，请把每篇论文的分支和 PR 都提交到私有仓库 [M2Eval/MMEval-SJTU](https://github.com/M2Eval/MMEval-SJTU)。请使用自己已获邀请的 GitHub 账号登录。公开仓库 `M2Eval/m2eval.github.io` 仅供维护者发布成品。投稿合并后，由维护者单独决定上线版本。

**首次参与**　确认仓库页面左上角的所有者已经是 `M2Eval`，再完整克隆仓库。

```sh
git clone https://github.com/M2Eval/MMEval-SJTU.git
cd MMEval-SJTU
```

**已有本地副本**　在原仓库目录执行 `git remote -v`。如果 `origin` 指向迁移前的团队仓库，执行下列命令。已有分支、提交和本地修改都会保留。若 `origin` 指向个人 fork，请保留它，只更新指向团队仓库的远程地址。

```sh
git remote set-url origin https://github.com/M2Eval/MMEval-SJTU.git
git remote -v
git fetch origin
```

**新建投稿**　开始制作前，确认手头修改已保存到合适的分支。以下示例请替换成自己的论文简称。已有投稿分支可直接继续使用。

```sh
git switch main
git pull --ff-only origin main
git switch -c paper/motion-bench
```

## 1　选择一种方式

**统一模板**　把仓库根目录的 [paper-template.json](paper-template.json) 复制到自己的目录并改名为 `paper.json`。填入论文信息即可生成专题页。可以只写英文，也可以按中文在前、英文在后的顺序填写双语内容。

**已有独立主页**　在 paper.json 里加 `projectUrl`。读者可以从专题的 Project page 链接进入已有网站。

**自带网页文件**　将静态页面存成同一目录下的 index.html，在 paper.json 里写入 `"page": "index.html"`，把页面依赖的样式、图片和脚本逐一写入 assets 数组。用相对路径引用它们。栏目中的 Project page 链接会打开你的完整页面，原有全站导航和专题样式保持不变。

```text
papers/motion-bench/
  paper.json
  index.html
  cover.jpg
  teaser.mp4
  assets/
    figure.png
    paper.css
```

只有 paper.json 是必需的。若不带自制页面，省略 page 和 assets 即可。用已有静态网页时，只提交可以在浏览器直接运行的成品。不要提交 node_modules、开发凭据、审稿信息、未授权素材或原始数据。

## 2　填写信息

```json
{
  "name": "MotionBench",
  "year": 2026,
  "topic": ["视频评测", "Video evaluation"],
  "title": ["视频中的运动一致性", "Motion consistency in video"],
  "author": "Authors · Venue",
  "summary": ["研究问题和方法。", "Research question and approach."],
  "paperUrl": "https://example.org/paper",
  "codeUrl": "https://example.org/code",
  "cover": "cover.jpg",
  "video": "teaser.mp4",
  "page": "index.html",
  "assets": ["assets/figure.png", "assets/paper.css"]
}
```

- 必填字段为 name、year、topic、title、summary。目录名以小写英文字母开头，只用小写英文字母、数字和短横线，最多 64 个字符。目录名就是稳定链接中的标识，请勿与他人重名。
- 可选字段包括 author、paperTitle、finding、tags、paperUrl、projectUrl、codeUrl、cover、video、page 和 assets。不提供的字段直接删掉。外部网址使用 HTTPS。
- 专题可以增加统计数据 `"stats": [["120", "视频", "Videos"]]`，评测方法 `"axes": [["时序", "Timing", "中文说明", "English description"]]`，或短片章节 `"scenes": [[0, "概览", "Overview", "中文说明", "English description"]]`。章节按起始秒数升序排列。
- 请用相对路径和简短英文文件名。封面支持 JPG、PNG、WebP、AVIF，短片支持 MP4、WebM。cover 和 video 声明的文件无需在 assets 重复列出。

## 3　预览并提交

在完整克隆的私有仓库根目录运行以下命令。预览使用 Python 3.9 及以上版本，无需安装依赖。

```sh
python3 atlas.py check motion-bench
python3 atlas.py preview motion-bench
```

打开终端给出的本地链接，确认中英文、封面、资源链接以及视频。确认后只提交自己的目录。

```sh
git add -- papers/motion-bench/
git diff --cached --stat
git commit -m "Add MotionBench project page"
git push -u origin paper/motion-bench
```

打开 [M2Eval/MMEval-SJTU 的 Pull requests](https://github.com/M2Eval/MMEval-SJTU/pulls)，选择 New pull request。确认 base 为 `main`、compare 为 `paper/motion-bench`，检查差异只涉及自己的论文目录。注明可以公开的版本、论文链接、预览截图，以及需要暂缓公开的内容。若只使用 GitHub 网页，可先在自己的分支选择 Add file → Create new file，填写 `papers/motion-bench/paper.json`，再到该目录通过 Upload files 添加素材，最后发起 Pull Request。

维护者决定是否收录及何时发布。在同一目录内更新页面时，继续按单篇论文提交即可。其他人的新提交不会改变你已收录的版本。
