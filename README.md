# WISH FILM · Vercel 배포판

기존 WISH FILM v23 화면을 그대로 쓰면서 수업 서버를 Next.js와 PostgreSQL로 옮긴 프로젝트예요. 압축을 푼 뒤 **package.json이 보이는 wish-film 폴더**를 Antigravity에서 열어 주세요. 예전에 받은 원본이나 제작 키트는 필요 없어요.

## 1. 컴퓨터에서 먼저 확인하기

Node.js 24를 설치한 상태에서 다음 두 명령을 차례로 실행하세요.

```sh
npm ci
npm run local
```

첫 실행은 연습용 PostgreSQL을 추가로 설치해요. 브라우저에서 [내 컴퓨터의 WISH FILM 열기](http://127.0.0.1:3000)를 누르세요. 서버는 Ctrl+C로 종료하고 다음에는 npm run local만 실행하면 돼요. Windows PowerShell에서 npm.ps1이 차단될 경우 npm.cmd를 쓰면 돼요.

| 확인할 활동 | 실행 방법 |
| --- | --- |
| 개인 체험 | START를 눌러 프레임부터 인화까지 진행해요. 작업은 같은 브라우저에 저장돼요. |
| 교사 | 일반 창에서 교사용 ㅣ 수업 관리 → 관리번호 만들기 → 내 수업 → 수업 만들기 순서로 가상 수업을 만들어요. |
| 학생 | 같은 컴퓨터의 시크릿 창에서 수업 참여하기를 눌러 수업 코드와 학생 코드를 넣어요. 시험용 사진으로 네 컷을 만들고 제출해요. |
| 발표 | 교사 창에서 결과물 발표를 선택해요. 사진 위에 마우스를 올리면 뒷면에 콘티가 보이고 클릭하면 고정돼요. |

연습 데이터는 내 컴퓨터의 .wish-local 폴더에만 남아요. 이 폴더와 .env.local은 공유하면 안 돼요. 휴대폰으로 QR 수업에 참여하려면 아래 배포까지 진행해야 해요.

### Antigravity에 붙여 넣을 문장

```text
이 폴더는 WISH FILM의 Vercel용 완성 소스야. 새 프로젝트를 생성하지 마.
README.md를 읽고 Node.js 24에서 npm ci, npm run local 순으로 실행해 줘.
로컬 첫 화면을 열고, 다른 터미널에서 npm test를 실행해 수업 서버를 검증해 줘.
기존 디자인과 문구는 유지해 줘. 비밀 키와 연결 문자열은 채팅에 표시하지 마.
아직 GitHub에 올리거나 Vercel에 배포하지 마.
```

## 2. GitHub에 올리기

1. GitHub에 비공개 저장소를 만들고 wish-film 폴더의 **내용**을 올려요. 저장소 첫 화면에서 app, public, server, package.json이 함께 보여야 해요. ZIP 하나만 올리면 앱을 빌드할 수 없어요.
2. GitHub Desktop이나 Antigravity의 Git 기능을 쓰면 숨김 파일과 폴더 구조를 유지할 수 있어요. 그림, 영상과 글꼴이 들어 있는 public 폴더도 포함하세요.
3. 커밋 전 변경 목록에서 .env.local, .wish-local, node_modules, .next와 실제 학생 사진이 빠졌는지 확인하세요. 기본 .gitignore를 포함해 두었어요. .env.example에는 변수 이름만 있어요.

## 3. Vercel에서 공개하기

| 순서 | 할 일 |
| --- | --- |
| ① 가져오기 | [Vercel 새 프로젝트](https://vercel.com/new/import)에서 GitHub 저장소를 Import해요. Framework는 Next.js, Root Directory는 package.json이 있는 폴더, Node.js는 24.x예요. Build와 Output 설정은 기본값을 유지하세요. |
| ② 사이트 생성 | 먼저 Deploy해도 돼요. 계정 연결 전에는 개인 체험을 쓸 수 있고 수업 서버는 대기 상태예요. |
| ③ 데이터베이스 | 프로젝트의 Storage 또는 [Vercel Marketplace](https://vercel.com/marketplace/neon/neon)에서 Neon Postgres를 새로 만들고 이 프로젝트의 Production에 연결해요. 요금과 용량을 확인하고 선택하세요. |
| ④ 연결 확인 | Settings → Environment Variables에서 DATABASE_URL 또는 POSTGRES_URL이 들어왔는지 확인해요. 연결할 때 기본 이름을 유지하세요. 두 값이 있으면 DATABASE_URL이 우선이에요. |
| ⑤ 비밀 키 | 압축을 푼 폴더의 tools 안에서 create-key.html을 브라우저로 열어요. ‘키 만들기 → 값 복사’를 누르고 환경 변수 하나를 이름 WISH_SECRET, 값은 방금 복사한 64자리로 등록해요. Production에 적용하세요. |
| ⑥ 반영 | Deployments에서 최신 배포를 Redeploy해요. 최종 주소 뒤에 /api/health를 붙여 열고 ready가 표시되면 준비가 끝나요. SQL을 따로 복사할 필요가 없어요. |
| ⑦ 수업 시연 | Vercel 프로덕션 주소에서 새 수업을 만들어요. 로그인하지 않은 휴대폰으로 QR을 찍고 학생 코드로 참여해 제출·발표까지 확인하세요. 참여 링크와 QR은 교사가 접속한 도메인으로 생성돼요. |

계정 연결 전 만들어진 주소의 첫 화면이 열려도 수업 서버가 준비된 것은 아니에요. 꼭 /api/health를 확인하세요. GitHub 저장소는 비공개로 두고 학생 접속용 웹사이트는 로그인 없이 열려야 해요. 실제 수업에 Preview 주소를 사용하지 마세요.

### 필요한 값은 두 가지예요

| 변수명 | 값 |
| --- | --- |
| DATABASE_URL 또는 POSTGRES_URL | 서버용 PostgreSQL 연결 주소. Neon을 연결할 때 자동으로 등록된 연결 풀 주소를 권장해요. |
| WISH_SECRET | 처음 한 번 생성한 64자리 비밀 키. 관리번호나 학생 코드와 달라요. 비밀번호 관리자에 보관하세요. |

비밀 키는 터미널의 npm run --silent key로도 만들 수 있어요. **같은 DB에 재배포할 때는 기존 키를 유지하세요.** 임의로 바꾸면 기존 번호를 사용할 수 없어요. 두 변수 모두 NEXT_PUBLIC_을 앞에 붙이지 마세요. 채팅이나 GitHub에 값을 올리지 마세요.

### 상태 확인

| /api/health 응답 | 확인 사항 |
| --- | --- |
| ready | DB 연결과 서버용 키를 확인했어요. |
| setup_required | 연결 주소와 WISH_SECRET 형식이 맞는지, 환경 변수를 Production에 적용한 뒤 재배포했는지 확인하세요. |
| key_mismatch | 이 DB에서 처음 사용한 WISH_SECRET을 복원한 뒤 재배포하세요. 데이터베이스를 지우지 마세요. |
| database_unavailable | DB 활성 상태, 연결 주소, SSL 인증서와 스키마 생성 권한을 확인하세요. 서버 연결에 실패하면 임시 메모리에 수업을 저장하지 않아요. |

## 4. 선택 사항 ㅣ Gmail과 구글 시트

수업을 만들고 학생 작품을 제출·발표하거나 PDF를 저장할 때 Google 계정은 필요 없어요. Google 기능도 함께 쓸 경우에만 아래를 진행하세요.

1. Google Cloud에서 Gmail API와 Google Sheets API를 활성화하고 OAuth 동의 화면을 설정해요. 테스트 상태라면 이용할 선생님 계정을 테스트 사용자로 지정하세요.
2. 웹 애플리케이션용 OAuth 클라이언트를 만들고 승인된 자바스크립트 원본에 실제 배포 도메인을 경로 없이 등록하세요. 예시는 https://내주소.vercel.app 형식이에요.
3. Vercel의 NEXT_PUBLIC_GOOGLE_CLIENT_ID에 해당 클라이언트 **ID**만 넣고 재배포해요. 클라이언트 보안 비밀번호는 쓰지 않아요.
4. 수업 안내장은 Google 시트에 새로 만들 수 있어요. 학생 코드는 시트에 저장하지 않아요. 메일은 교사가 직접 Google 계정을 선택해 수신 주소를 확인하고 발송을 눌렀을 때만 그 계정으로 보내요. 학생 명단이나 관리번호를 넣지 않아요.
5. 외부 학교에 공개하기 전 Google 계정 정책과 필요한 권한 검토를 확인하세요. 연결하지 않아도 학생 코드 관리에서 PDF를 저장할 수 있어요.

## 5. 운영 전에 참고할 점

- 기존 ChatGPT 사이트와 별도 서비스예요. 기존 관리번호, 수업, 제출물, 기기별 초안은 가져오지 않아요. 새 주소에서 새 관리번호와 수업 코드를 만드세요.
- 사진은 한 장씩 압축해 서버가 접근을 확인한 뒤 DB에 보관해요. 별도 공개 이미지 경로는 만들지 않아요. 한 장당 약 1.43MB 이하로 제한해요. 반이 많으면 사진이 DB 용량을 빠르게 차지할 수 있어요. 여러 학급에 배포하기 전 제공사의 저장 용량·비용·백업 정책을 확인하세요.
- 참여 링크에는 수업 코드만 있어요. 각 학생 코드는 개별 전달하고 교사용 관리번호는 공유하지 마세요. 발표 시 이름과 미래의 나에게 쓴 말은 숨겨요. 학생이 사진과 콘티에 직접 적은 정보는 자동으로 가려지지 않아요.
- 학생 사진 사용과 보관 기간은 학교 기준에 맞춰 정하세요. 필요하면 얼굴이 나오지 않는 그림이나 소품 사진을 활용할 수 있어요. 수업 마감은 자료를 보관하고, 수업 삭제는 해당 수업 및 사진을 함께 삭제해요.
- Production과 Preview는 DB와 키를 분리하세요. 서버에 실제 학생 정보를 넣기 전 새 가상 학급으로 먼저 확인하는 것을 권장해요.

개발 구조와 검증 명령은 [TECHNICAL.md](TECHNICAL.md)에 정리했어요.

[GitHub 업로드](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github) · [Vercel Git 연결](https://vercel.com/docs/git) · [DB 연결](https://vercel.com/docs/marketplace-storage) · [환경 변수](https://vercel.com/docs/environment-variables) · [Google 계정 연결](https://developers.google.com/identity/oauth2/web/guides/use-token-model)
