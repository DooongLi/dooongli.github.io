This is the source code to Dong Li`s public academic website: https://dooongli.github.io. Website template came from https://github.com/jonbarron/website.

## 课程发布

在公开仓库 DooongLi/CourseMuseum 的 main 分支下新增一级目录，例如 CS231N/index.html。
使用 UTF-8，在 title 中写课程名，资源放在同目录并使用相对路径。该目录的非隐藏文件会公开发布，请勿放入私密资料。点号或下划线开头的课程目录会跳过。

主页仓库的 Pages 来源应设为 GitHub Actions。主页 main 更新时立即构建，另在每小时第 17 分钟检查两个仓库版本，实际执行时间可能延后。也可在 Actions → Publish homepage and courses → Run workflow 手动触发。公开仓库长期无活动时 GitHub 可能暂停定时任务。

线上 /courses/ 以 CourseMuseum 为准，移除或重命名目录会使旧链接失效。当前主页仓库内的 CME296 副本仅供直接打开静态首页时使用。分讲链接保存在 courses/index.html 中，章节结构变化时需要更新。构建脚本将主页、样式、images 和生成的 courses 目录打包到 _site。

在主页仓库根目录预览（输出目录必须尚不存在）

    python3 scripts/build_site.py ../CourseMuseum-new _site
    python3 -m http.server --directory _site
