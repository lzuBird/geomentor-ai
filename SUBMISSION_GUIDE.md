# ForgeHacks December 2026 提交教程

**截止时间为美国东部时间 2026 年 12 月 27 日 12:00（EST），即北京时间 2026 年 12 月 28 日 01:00。** 主赛道选择 **AI + Education**。官方要求提交项目描述、可播放的演示视频和可供评委查看的 GitHub 源码。报名资格与团队成员需按本人真实情况确认。官方规则要求一个团队只提交一个作品。 [赛事页面](https://forgehacks-december-2026.devpost.com/) · [官方规则](https://forgehacks-december-2026.devpost.com/rules)

## 1. 本机检查

1. 解压完整交付 ZIP，打开其中的 `GeoMentor-AI/index.html`，保留 `assets/` 相对路径。
2. 点击 **Start diagnostic** 并提交一题。确认答案解析、掌握概率和推荐可见。
3. 播放 `DEMO.mp4`。视频为英文，含画面内字幕和合成英文旁白。`DEMO.srt` 可作为播放器的独立字幕上传。
4. 准备 GitHub 和 YouTube 或 Vimeo 登录。发布前核对仓库成员、项目权利和参与者信息。

## 2. GitHub 上传

1. 在 GitHub 建立一个新仓库，名称可用 `geomentor-ai`。选择 **Public** 可方便评委查看。若使用私有仓库，按赛方页面要求提前授予组织方访问权限。
2. 上传 **GeoMentor-AI 文件夹内的内容**，让根目录直接包含 `index.html`、`README.md`、`assets/`、`tests/`、文档和截图。完整 ZIP 仅作为交付与备份。演示视频按下方步骤发布到视频平台，若省略仓库内的 MP4，请把 README 中的本地视频链接替换为真实视频链接。
3. 在 GitHub 页面选择 **Add file → Upload files**，拖入项目文件和子目录并提交。仓库描述可用以下 Devpost tagline。
4. 若使用 Git，在新仓库空白目录下可执行以下命令。仅添加本项目文件并替换实际的 GitHub 账号名称。

```powershell
git init -b main
git add .
git commit -m "Add GeoMentor AI hackathon project"
git remote add origin https://github.com/YOUR_ACCOUNT/geomentor-ai.git
git push -u origin main
```

5. 可选部署。打开 **Settings → Pages → Deploy from a branch → main → / (root)**。保存后等待 GitHub 给出真实链接，使用隐私窗口打开并实际答一题。将该链接粘贴到 Devpost 的 Try it out。 [GitHub Pages 指南](https://docs.github.com/en/pages/quickstart)

## 3. 上传演示视频

将 `DEMO.mp4` 上传到 YouTube 或 Vimeo，设置为公开、允许嵌入。视频标题可用 **GeoMentor AI | ForgeHacks December 2026 Demo**。用隐私窗口打开播放页面，确认无需登录即可播放，然后把正式播放链接填入 Devpost。

## 4. Devpost 字段

在赛事页面加入活动，然后选择 **Start project**。以下涵盖 Devpost 公布的常规提交步骤，以及 ForgeHacks 公开要求。登录后的赛事专属题目以实际表单为准。 [Devpost 填写说明](https://help.devpost.com/article/126-know-your-submission-steps) · [提交操作说明](https://help.devpost.com/article/122-how-to-enter-a-submission)

| 阶段或字段 | 填写或上传内容 |
| --- | --- |
| Manage Team | 个人参加时保留自己的账户。组队时邀请真实队友并确认名单，共 1 至 4 名符合资格的学生。 |
| Project name | **GeoMentor AI — Adaptive Geography Learning and Intelligent Tutoring Platform** |
| Project tagline / Elevator pitch | **An offline geography tutor that turns each answer into an explainable mastery update and a personalized next step.** |
| Thumbnail | 上传 `screenshots/01-overview.png`。该图为 1440×960，比例 3:2。 |
| Project story / Description | 粘贴 `PROJECT_DESCRIPTION.md` 正文。该文覆盖 Inspiration、What it does、Target users、How we built it、AI methodology、Real-world impact、Challenges、Accomplishments、What we learned、Limitations、What's next 和 Built with。 |
| Built with | HTML, CSS, JavaScript, HTML Canvas, localStorage, Bayesian Knowledge Tracing, TF-IDF。只选能添加的实际技术标签。 |
| Try it out / Live demo | 填入实际的 GitHub Pages 地址（部署成功后），或填写可访问的源码仓库并在说明中标注本地运行步骤。 |
| Source code / GitHub repo | 填写真实仓库地址 `https://github.com/你的账号/geomentor-ai`，检查 README 和源码可见。 |
| Video demo link | 填入已上传的 YouTube 或 Vimeo 播放地址。 |
| Image gallery | 上传 `screenshots/` 中的六张实际运行图。如需增加架构图，上传 `ARCHITECTURE.png`。 |
| Track / Category | **AI + Education** |
| AI use / Technical approach | **Difficulty-conditioned Bayesian Knowledge Tracing updates mastery from scored answers. The recommendation engine ranks review and practice based on mastery, recent errors, spacing and prerequisites. The offline assistant retrieves bilingual lesson passages using TF-IDF.** |
| New work / Existing project | **GeoMentor AI was developed as a standalone project for this entry with OpenAI Codex assistance. The app, bilingual content, labs, recommendation engine and tests were developed specifically for this project. Prior projects were inspected for workflow context and contributed no runtime code or assets.** |
| Optional file upload | 仅在表单指定时上传所需材料。提交完整 ZIP 前核对表单大小限制；视频与源码链接仍按官方字段填写。 |
| Submitter type, country, student status | 按真实信息选择个人或团队，填写真实居住地及学生身份。 |
| Sponsor prizes | 仅申报实际符合条件的奖项。此次项目未使用 Prelint、Momen 或其他赞助工具。 |
| Terms / Submit | 亲自阅读规则和授权条款，勾选同意后点击 **Submit**，核对状态为 **Submitted**。 |

## 5. 仍需本人完成

确认报名资格、队员和账号信息；发布 GitHub 仓库及视频；填入真实外链；使用隐私窗口检查可访问性；在截止前点击提交。项目包已在本机生成，公开发布与比赛提交由参赛者确认并操作。

