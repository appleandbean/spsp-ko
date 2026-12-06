# 열혈시대극 SPSP 한글판 — 휴대폰으로 같이 하기

주소(게시 후): https://appleandbean.github.io/spsp-ko/

쿄루칸(KYOLUCAM)의 「くにおくんの時代劇だよ全員集合！ リメイク ver0.982」(열혈시대극 SPSP) 한글판을 휴대폰 브라우저에서 돌립니다.
**혼자 하기**도 되고, 휴대폰 한 대가 **방장(1P)**이 되어 친구들이 **QR이나 방 코드**로 2P~4P로 들어와 함께할 수도 있습니다. PC나 별도 서버 없이 휴대폰끼리 직접(P2P) 연결합니다.

원작 실행 파일 `jidaigeki.exe`와 엔진 `Skeleton\Skeleton.dll`을 [Theseus](https://github.com/evmar/theseus)(x86 → Rust 정적 번역, Apache-2.0)로 WebAssembly로 옮겨 그대로 돌립니다. 같은 엔진을 쓰는 「스파이vs스파이vs스파이vs스파이」 휴대폰판(https://appleandbean.github.io/spyvsspy4-ko/)과 같은 방식입니다.

**각자 실행(lockstep)**: 모든 휴대폰이 같은 게임을 직접 돌리고 **프레임별 버튼 입력만** 주고받습니다. 가상 시계와 고정 날짜(`seed`)를 쓰므로 같은 입력이면 같은 장면이 나옵니다. 방장이 30프레임마다 화면 해시를 보내고, 어긋나면 "다시 맞추기"를 안내합니다. 늦게 들어온 친구는 처음부터 기록을 빠르게 재생해 따라옵니다.

## 알아 둘 것

- **처음 켤 때 오래 걸립니다.** 게임이 시작하면서 데이터 파일을 한 글자씩 읽습니다. 원작이 그렇게 만들어져 있습니다. PC 크롬에서 첫 화면까지 약 30초가 걸리고(번역본 Rust 실행 16초), 휴대폰에서는 1~2분이 걸릴 수 있습니다. 그동안 "게임 데이터를 읽는 중… N초"가 표시됩니다.
- 번역된 게임(wasm)은 135MB이지만 전송할 때는 gzip으로 약 14MB입니다. GitHub Pages가 압축해서 보냅니다.
- 인원: 스토리 모드는 최대 4명(원작 기준). **몇 명이서 할지는 1P(방장)가 게임 모드 화면에서 고릅니다.** 1P~4P와 COM 수를 고른 뒤, 각자 자기 버튼으로 캐릭터를 고릅니다. 원작의 연승 결투는 8명까지 되지만, 이 판은 휴대폰 4대(4P)까지만 지원합니다.
- 함께 하기에서는 저장(이어하기)이 남지 않습니다. 혼자 하기의 저장만 그 휴대폰 브라우저에 남습니다.

## 파일

| 파일 | 역할 |
|---|---|
| `site/` | 게시하는 파일 그대로(GitHub Pages). `index.html`, `assets/`(페이지 스크립트, wasm), `spsp/`(게임 데이터), `icons/`, `vendor/`(PeerJS, QR) |
| `site/spsp/pack.json`, `pack.bin.gz` | 게임 데이터 묶음(그림·소리·스테이지·데이터 등 약 12MB → 0.8MB). 웹판 키 설정, 창 모드 설정, GDI 글꼴(`gdifont.bin`)도 들어 있습니다 |
| `site/spsp/Bgms/*.wav`, `lazy.json` | 배경음악 70곡(82MB). 묶음에 넣지 않고, **게임이 그 곡을 처음 열 때 그 파일만** 내려받습니다 |
| `site/assets/spsp_bg-*.wasm.gz` | 번역된 게임(wasm)을 gzip으로 압축한 것. GitHub 파일 크기 한도(100MB) 때문에 압축해서 올리고, 게시 워크플로가 풀어서 내보냅니다(`.wasm`은 `.gitignore`) |
| `.github/workflows/pages.yml` | `main`에 올리면 `site/`를 GitHub Pages에 게시합니다(wasm.gz 풀기 포함) |
| `serve.mjs` | 이 PC에서 시험할 때 쓰는 정적 서버: `node serve.mjs` → http://localhost:8096/ (`.wasm`이 있어야 하므로 아래 빌드 6단계 뒤에) |
| `Galmuri_라이선스(OFL).txt` | 한글 글꼴 라이선스 |

## 빌드(다시 만들 때)

작업 폴더: `D:\Projects\spsp`(시험·빌드 스크립트는 `try\`, 웹 페이지 원본은 `web\`), `D:\Projects\theseus`(번역기, `out\spsp\`). 셸 스크립트는 모두 Git Bash에서 돌립니다.

1. 한글판 게임 복사: `한글화작업\build.py`로 만든 `게임\` → `D:\Projects\spsp\game\`
2. 진입점 목록: `python -I D:\Projects\spsp\try\relocptrs.py <game>\jidaigeki.exe <game>\Skeleton\Skeleton.dll a20000 D:\Projects\theseus\out\spsp\entry_points.txt`
   - exe·dll의 재배치표에서 코드를 가리키는 주소(함수 포인터, 가상 함수 표 등) 7,165개를 모읍니다.
   - 이 목록이 없으면 데이터를 코드로 잘못 읽은 블록이 진짜 함수를 덮어 번역에서 빠집니다.
3. 번역: `bash /d/Projects/theseus/out/spsp/translate.sh`(Rust 환경 `. /d/devtools/rustenv.sh`를 먼저 불러옵니다. 약 3분)
4. 크레이트 나누기: `python -I D:\Projects\spsp\try\split_crates.py`
   - 205MB짜리 크레이트 하나는 이 PC 메모리(16GB)로 컴파일할 수 없어 25개로 나눕니다.
   - Borland `sprintf`를 손으로 쓴 Rust 함수로 바꿉니다(불러오기 시간 −25%).
5. wasm 빌드: `JOBS=5 bash /d/Projects/spsp/try/build_wasm.sh`(약 15분)
6. 게임 데이터·페이지:
   - `python -I D:\Projects\spsp\try\make_webdata.py`(GDI 글꼴은 `try\gen_gdifont.py`)
   - `D:\Projects\spsp\web`에서 `npx vite build`
   - `python -I D:\Projects\spsp\try\deploy_site.py`로 이 폴더의 `site\`에 복사

PC 시험(헤드리스 크롬): `D:\Projects\spsp\try\web\`의 스크립트.
- `solo.mjs`: 혼자 하기
- `multi.mjs`: 방장과 참가자, `LATE=1`이면 늦은 참가자
- `padtest.mjs`: 게임패드 흉내

Rust 실행(화면 없이): `try\run.sh`. `LOCKSTEP=1`과 `PADSCRIPT=`를 주면 결정성을 시험합니다.

## 조작

| | 터치 | 블루투스 게임패드(표준 배치) | 키보드 |
|---|---|---|---|
| 이동 | 십자키 | 십자키·왼쪽 스틱(비표준 패드: 축 6·7, 모자 스위치 축 9) | 방향키·WASD |
| 펀치 A(메뉴 결정) | 펀치 A | 아래 버튼(A/×) | X |
| 킥 B | 킥 B | 오른쪽·왼쪽 버튼 | Z |
| 점프(A+B) | 점프 | 위 버튼·어깨 버튼 | C·Space |
| 스타트(일시 정지·메뉴) | 시작 | Start | Enter |
| 셀렉트(표시 전환) | 선택 | Select | Shift |

- 게임패드나 키보드를 쓰면 터치 버튼이 접히고 화면이 커집니다(상단 🎮로 전환). 짧게 톡 친 버튼도 0.08초 동안 눌린 것으로 유지합니다.
- 원작의 버튼 순서(위·아래·왼쪽·오른쪽·셀렉트·스타트·B·A·A+B)대로 웹판 키 설정(`Datas/config.txt`)을 네 명 모두 키보드 코드로 고정했습니다. 게임 안의 설정 메뉴에서 키 설정을 바꾸면 조작이 엉키므로 바꾸지 마세요(바꿔도 다음에 켤 때 되돌아갑니다).

## 원작·글꼴

- 원작: 쿄루칸 「くにおくんの時代劇だよ全員集合！ リメイク ver0.982」. 패미컴판 「다운타운 스페셜 쿠니오군의 시대극이다 전원집합!」(테크노스 재팬)을 다시 만든 동인 게임입니다. 이 판은 비공식 한국어 번역판입니다.
- 한글 글꼴: Galmuri7(Copyright Lee Minseo, SIL Open Font License 1.1, https://github.com/quiple/galmuri)
  - 게임 안 비트맵 글꼴(`Graphics\string.bmp`)과 GDI 글자(`gdifont.bin`)에 씁니다. GDI 글자 글꼴은 같은 글리프로 만들었습니다.
- 번역기: Theseus(Apache-2.0).
