# AI Playlist Filter

A Chrome extension that flags (or hides) YouTube videos and playlists that look AI-made, so you can listen to human-made music without having to dig through descriptions and comments first.

> **English** · [한국어](#ai-플레이리스트-필터-한국어)

> **Disclosure:** this project was written with the help of AI (Claude). Fitting, given what it does. All detection rules were tested against real videos, but the extension as a whole has had limited real-world testing, so expect mistakes.

## Why

Many "playlist" videos are made with AI music tools, but that's often only mentioned deep in the description or in the comments — if at all. This extension reads those places for you and puts a label on the video.

## Screenshot

![Screenshot: in the sidebar, a playlist whose description mentions Suno gets an "AI suspected" badge and is dimmed, while videos that declare "No AI" are left alone](docs/screenshot.webp)

*Sidebar: the "Deep House" playlist (description mentions Suno) gets the badge and is dimmed; "No AI Winter Jazz" is left untouched. The screenshot was taken in a Korean browser, where the badge reads "AI 의심"; in other languages it reads **Possible AI**.*

## What it does

- **Video lists (home, search, sidebar):** adds a red **Possible AI** badge (**AI 의심** in a Korean browser). The video description is fetched in the background, so a title with no hint can still be caught.
- **Watch page:** shows a warning banner that quotes the exact sentences from the description and comments that mention AI.
- **Channel memory:** every description it reads is recorded as "mentions AI / doesn't". If several videos of one channel mention AI, the whole channel gets flagged.
- **Music only:** videos with no sign of being music (e.g. "AI era, AI developers" talks, AI news, tutorials) are ignored, even though the word "AI" appears.
- **Official videos are skipped:** VEVO channels, "- Topic" channels and titles like "Official Video" / "공식 MV" are not judged. Exceptions: YouTube's own AI label or a match in the public AI-artist list still flags them.
- **Respects "No AI" claims:** phrases like `No AI`, `100% human`, `AI banned here`, `Sick of AI`, `AI 사용 안 함`, `AI 금지` are treated as a human-made declaration, not as AI use. A weak claim such as "I composed it myself" does not count if the same text also says AI was used.
- **Wide coverage of wording:** names of AI music/image/video tools (Suno, Udio, Mureka, Riffusion, Soundraw, AIVA, Midjourney, ChatGPT, …) and phrases like *created by AI*, *helped by AI*, *AI-assisted*, *AI 사용*, *AI 활용*, *AI로 만든* in English and Korean.
- **YouTube's own label:** picks up YouTube's "Made with AI" / "altered or synthetic content" disclosure when the uploader ticked it. This is the most reliable signal.
- **Public AI-artist list:** videos from channels (or artists linked via Spotify / Apple Music in the description) found in the community-curated [Soul Over AI](https://souloverai.com) database are flagged, even with no mention of AI anywhere. Your own "Not AI" choice always wins over the list. See [Data](#data).
- **Weak hints:** e.g. a description that mentions "a paid commercial licence" for the music (common wording for AI music tool subscribers).
- **Ignores YouTube's own AI summary:** the "AI-generated video summary" box is not counted as the uploader using AI.
- **You have the last word:** hover a video and click **Mark as AI channel** / **Not AI**. Choices are remembered.
- **Settings (toolbar icon):** badge only / dim + badge (default) / hide completely, sensitivity, list scanning on/off, and your blocked-channel list.
- **Language:** the interface (badge, banner, buttons, settings) is in Korean if your browser is set to Korean, otherwise in English.

## Install (developer mode)

1. Download or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Reload YouTube.

After you pull an update, click the reload icon on the extension's card in `chrome://extensions`, then reload YouTube.

## How it works

Plain JavaScript, Manifest V3, no build step.

| File | Role |
|---|---|
| `manifest.json` | Extension manifest. Runs only on `youtube.com`; only the `storage` permission. |
| `content.js` | Detection and UI. Watches the page with a `MutationObserver`, scores each video, fetches descriptions, keeps the channel history. |
| `content.css` | Badge, button and banner styles. |
| `popup.html` / `popup.js` | Settings popup. |

Scoring is rule-based: regular expressions for AI mentions (strong) and negations (which cancel the score), plus bonuses for channel history and comments. There is no model and no server.

## Privacy

- Nothing is sent anywhere. There is no analytics and no server.
- Settings, your blocked/allowed channels and the per-video "mentions AI" records are stored locally with `chrome.storage.local`.
- To read descriptions, the extension requests YouTube watch pages from your own browser, the same way YouTube itself does. Each page is about 1.5 MB, so this uses some data; you can turn it off in the settings ("Also read descriptions of videos in lists"). Descriptions are cached locally so each video is downloaded only once.

## Limitations

- It reads **text only**. A channel that never mentions AI, or text hidden in a thumbnail, won't be caught. It cannot tell by listening.
- Comments are read only on the watch page, not in lists.
- Keyword rules can misfire, for example on a comment like "is this AI?". The quoted sentence is shown so you can judge, and the **Not AI** button fixes the channel.
- YouTube changes its page structure from time to time, which can break the selectors in `content.js`.

## Data

`ai-artists.js` bundles about 1,400 artists from the [Soul Over AI](https://souloverai.com) index, licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and modified (reduced to names and platform IDs). The list is crowd-sourced and probabilistic, so entries can be wrong. If a video is flagged because of it, use **Not AI**. The upstream project is deprecated, so the data may be out of date. Details and how to regenerate it: [DATA-ATTRIBUTION.md](DATA-ATTRIBUTION.md).

## Contributing

Found a video it got wrong? Open an issue with the link and what you expected. Wrong results are the most useful thing to report, since most rules were added from real cases.

## License

[MIT](LICENSE)

---

<a id="ai-플레이리스트-필터-한국어"></a>

# AI 플레이리스트 필터 (한국어)

유튜브 영상·플레이리스트 중 **AI로 만든 것으로 보이는 것**에 표시를 붙이거나 숨겨 주는 크롬 확장 프로그램입니다. 설명란이나 댓글을 일일이 뒤져 보지 않아도, 사람이 만든 음악을 골라 들을 수 있게 하는 것이 목적입니다.

> [English](#ai-playlist-filter) · **한국어**

> **알림:** 이 프로젝트는 AI(Claude)의 도움을 받아 만들었습니다. AI 콘텐츠를 가려내는 도구인 만큼 밝혀 둡니다. 탐지 규칙은 실제 영상으로 검증했지만, 확장 프로그램 전체는 실사용 검증이 충분하지 않아 오류가 있을 수 있습니다.

## 만든 이유

AI 음악 도구로 만든 "플레이리스트" 영상이 많은데, 그 사실이 설명란 깊숙이나 댓글에만 적혀 있거나 아예 없는 경우가 많습니다. 이 확장은 그 부분을 대신 읽고 영상에 표시를 붙여 줍니다.

## 스크린샷

![스크린샷: 오른쪽 추천 목록에서 설명란에 Suno가 언급된 플레이리스트에는 "AI 의심" 배지가 붙고 흐려지며, "No AI"를 선언한 영상은 그대로 둡니다](docs/screenshot.webp)

*추천 목록: 설명란에 Suno가 언급된 "Deep House" 플레이리스트에 **AI 의심** 배지가 붙고 흐려집니다. "No AI Winter Jazz"는 그대로입니다.*

## 기능

- **영상 목록(홈, 검색, 추천):** 빨간 **AI 의심** 배지를 붙입니다(한국어가 아닌 브라우저에서는 **Possible AI**). 영상 설명란을 백그라운드로 가져오기 때문에, 제목에 단서가 없어도 잡을 수 있습니다.
- **시청 화면:** 설명란과 댓글에서 AI를 언급한 **문장을 그대로 인용**해 경고 배너로 보여 줍니다.
- **채널 기록:** 읽은 설명란마다 "AI 언급 있음/없음"을 기록합니다. 한 채널의 여러 영상에서 AI 언급이 나오면 그 채널 전체를 의심합니다.
- **음악 영상만 대상:** 음악과 관련 없는 영상("AI 시대, AI 개발자" 강연, AI 뉴스, 강의 등)은 "AI"라는 단어가 있어도 판정하지 않습니다.
- **공식 영상은 제외:** VEVO 채널, "- Topic" 채널, 제목에 "Official Video" / "공식 MV"가 있는 영상은 판정하지 않습니다. 예외: 유튜브가 직접 붙인 AI 라벨이 있거나 공개 AI 아티스트 목록에 있으면 그래도 표시합니다.
- **"No AI" 선언 존중:** `No AI`, `100% human`, `AI 금지`, `Sick of AI`, `AI 사용 안 함` 같은 표현은 AI 사용이 아니라 사람이 만들었다는 선언으로 보고 제외합니다. "직접 작곡했다" 같은 약한 표현은, 같은 글에 AI를 썼다는 내용이 함께 있으면 인정하지 않습니다.
- **폭넓은 표현 감지:** Suno, Udio, Mureka, Riffusion, Soundraw, AIVA, Midjourney, ChatGPT 등 AI 도구 이름과 *created by AI*, *helped by AI*, *AI 사용*, *AI 활용*, *AI로 만든* 같은 영어·한국어 표현을 찾습니다.
- **유튜브 자체 라벨:** 업로더가 체크해서 유튜브가 붙이는 "AI로 제작" / "변경되었거나 합성된 콘텐츠" 표시를 읽습니다. 가장 믿을 만한 신호입니다.
- **공개 AI 아티스트 목록:** 커뮤니티가 모은 [Soul Over AI](https://souloverai.com) 목록에 있는 채널(또는 설명란의 Spotify/Apple Music 링크로 확인되는 아티스트)의 영상은 AI라는 말이 어디에도 없어도 표시합니다. 사용자가 직접 누른 "AI 아님"은 항상 목록보다 우선합니다. [데이터](#데이터) 참고.
- **약한 단서:** 음악에 "유료 상업 라이선스"가 있다는 설명처럼, AI 음악 도구 구독자가 흔히 쓰는 표현도 반영합니다.
- **유튜브의 "AI 생성 동영상 요약" 제외:** 유튜브가 붙이는 AI 요약 상자는 업로더의 AI 사용으로 세지 않습니다.
- **최종 판단은 사용자:** 영상에 마우스를 올리고 **AI 채널로 표시** / **AI 아님** 버튼을 누르면 기억해 둡니다.
- **설정(툴바 아이콘):** 배지만 표시 / 흐리게 + 배지(기본) / 완전히 숨김, 민감도, 목록 검사 켜기/끄기, 차단한 채널 목록.
- **언어:** 브라우저 언어가 한국어면 한국어로, 그 외에는 영어로 배지·배너·버튼·설정이 표시됩니다.

## 설치 (개발자 모드)

1. 이 저장소를 내려받거나 클론합니다.
2. 주소창에 `chrome://extensions`를 입력하고 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고 이 폴더를 선택합니다.
4. 유튜브를 새로고침합니다.

업데이트를 받은 뒤에는 `chrome://extensions`에서 이 확장 카드의 새로고침 버튼을 누르고 유튜브를 새로고침해 주세요.

## 동작 방식

빌드 도구 없이 순수 JavaScript(Manifest V3)로 만들었습니다.

| 파일 | 역할 |
|---|---|
| `manifest.json` | 확장 설정. `youtube.com`에서만 동작하며 `storage` 권한만 사용합니다. |
| `content.js` | 탐지와 화면 표시. `MutationObserver`로 페이지를 감시하며 영상별 점수를 매기고, 설명란을 가져오고, 채널 기록을 쌓습니다. |
| `content.css` | 배지, 버튼, 배너 스타일. |
| `popup.html` / `popup.js` | 설정 팝업. |

점수는 규칙 기반입니다. AI 언급(강한 신호)과 부정 선언(점수 취소)에 대한 정규식, 그리고 채널 기록과 댓글 가산점으로 계산합니다. 모델도 서버도 없습니다.

## 개인정보

- 어디로도 데이터를 보내지 않습니다. 분석 도구도, 서버도 없습니다.
- 설정, 차단/허용한 채널, 영상별 "AI 언급" 기록은 `chrome.storage.local`에 **내 브라우저 안에만** 저장됩니다.
- 설명란을 읽기 위해, 사용자의 브라우저가 유튜브 영상 페이지를 요청합니다. 유튜브가 직접 하는 것과 같은 방식입니다. 페이지 하나가 약 1.5MB라 데이터를 쓰므로, 설정의 "목록의 영상 설명란도 확인"에서 끌 수 있습니다. 읽은 설명란은 내 브라우저에 저장해 두어 영상당 한 번만 받습니다.

## 한계

- **텍스트만** 읽습니다. AI 사용을 어디에도 적지 않은 채널이나, 썸네일 이미지 속 글자는 잡지 못합니다. 소리를 듣고 판별하지도 못합니다.
- 댓글은 영상 목록이 아니라 시청 화면에서만 읽습니다.
- "이거 AI예요?" 같은 댓글에 오탐이 날 수 있습니다. 판단할 수 있도록 걸린 문장을 보여 주며, **AI 아님** 버튼으로 채널을 바로잡을 수 있습니다.
- 유튜브가 페이지 구조를 바꾸면 `content.js`의 선택자가 깨질 수 있습니다.

## 데이터

`ai-artists.js`에는 [Soul Over AI](https://souloverai.com) 목록의 아티스트 약 1,400명이 들어 있습니다. 라이선스는 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)이며, 이름과 플랫폼 ID만 남기도록 가공했습니다. 이 목록은 커뮤니티가 모은 확률적 평가라 틀린 항목이 있을 수 있어요. 목록 때문에 표시된 영상은 **AI 아님** 버튼으로 바로잡을 수 있습니다. 원본 프로젝트는 개발이 중단된 상태라 최신 정보가 아닐 수 있습니다. 자세한 내용과 데이터 갱신 방법은 [DATA-ATTRIBUTION.md](DATA-ATTRIBUTION.md)를 보세요.

## 기여

잘못 판정한 영상이 있다면 링크와 기대한 결과를 이슈로 남겨 주세요. 대부분의 규칙이 실제 사례에서 나왔기 때문에, 틀린 사례 제보가 가장 큰 도움이 됩니다.

## 라이선스

[MIT](LICENSE)
