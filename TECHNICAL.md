# WISH FILM · 실행과 검증

## 구성

- app/의 화면, 웹폰트, 인화, 사진 편집, PNG 및 PDF 출력은 WISH FILM v23을 바탕으로 해요. public/에는 원본 정적 자료 63개를 포함했어요.
- app/api/route.ts는 Next.js의 Node.js 런타임에서 동작해요. 수업 상태를 서버 메모리나 배포 파일 시스템에 저장하지 않아요. SQL에는 매개변수를 사용해요.
- server/db.ts와 server/schema.ts는 PostgreSQL 연결과 스키마 생성을 맡아요. 새 전용 데이터베이스와 소유자 권한의 연결을 사용하세요. 동시 최초 접속은 트랜잭션과 잠금으로 처리해요. DB가 처음 생성된 뒤에는 같은 WISH_SECRET인지 점검해요.
- 서버 측 DB 역할만 쓰는 wish_film 스키마에 수업·초안·제출본·세션·사진을 저장해요. 세션은 해시로 저장하고, 학생 코드 뒷자리는 암호화해 권한을 확인한 교사가 다시 조회할 수 있게 했어요. 세션 토큰은 페이지 메모리에만 두고 요청 헤더로 보내요.
- 학생의 초안 저장과 최종 제출은 분리돼요. 수정 번호가 뒤처진 저장은 409로 거절해요. 재발급된 학생 코드의 이전 세션은 종료해요. 수업 삭제 시 외래 키의 연쇄 삭제로 관련 사진까지 정리해요.
- app/google.ts는 교사 브라우저에서 Google Identity Services 토큰을 요청해요. Google 계정 확인, 본인 Gmail 발송, Google 시트 생성은 연동 설정과 사용자 동의가 있어야 동작해요. 서버 DB에 Google 액세스 토큰을 저장하지 않아요. 구글 시트에 저장을 새로 실행하면 새 파일을 만들어요.
- 사용하지 않는 이전 호스팅 전용 빌드, D1·R2 바인딩, 기존 계정 식별자와 로그인 커넥터를 제거했어요. 과거 사이트의 교사 비밀번호로 수업을 이관하는 기능은 지원하지 않아요.

## 로컬 확인

```sh
npm ci
npm run typecheck
npm run build
npm run local
```

npm run local은 첫 실행 때 tools/local 폴더에 연습용 PostgreSQL 패키지를 설치하고 127.0.0.1의 55439 포트에서 실행해요. 앱은 3000 포트를 사용해요. 연습용 DB와 키는 .wish-local에만 저장돼요. Node.js 24와 일반 사용자 권한이 필요해요. 서버를 유지한 상태로 두 번째 터미널에서 다음 명령을 실행하세요.

```sh
npm test
```

이 테스트는 로컬 주소만 허용하고 연습용 교사 계정 두 개와 수업 하나를 생성해요. 테스트가 끝나면 임시 수업은 삭제하고, 연습용 교사 계정은 로컬에 남아요. 운영 DB에 연결한 개발 서버에서는 실행하지 마세요. 반복해서 계정을 생성하면 10분 동안 요청 한도에 걸릴 수 있어요.

프로덕션 빌드와 로컬 DB를 조합하려면 npm run build 후 npm run local -- --production을 사용하세요. 실제 별도 테스트용 DB에 연결하려면 .env.example을 .env.local에 복사해 테스트 전용 값을 채운 뒤 npm run dev를 사용하세요. 배포된 사이트와 같은 DB를 사용하지 마세요.

## 검증 범위

- Linux, Node.js 24와 로컬 PostgreSQL에서 프로덕션 빌드, 신규 DB 초기화, 교사별 권한 분리, 학생 입장, 초안 재접속, 동시 저장 충돌, 타인 사진 접근 차단을 검사했어요.
- 사진 네 장 제출, 마감과 재개, 재제출, 개별 코드 재발급, 세션 무효화와 수업 삭제를 검사했어요.
- Chromium에서 START, 수업 참여 링크로 재입장, 모바일 크기에서 재제출 직후 PNG·PDF 다운로드, 교사 발표 화면의 사진 호버와 클릭 고정을 확인했어요.
- 운영 계정의 Vercel·Neon 연결, 실제 모바일 기기와 학교망, Gmail 발송과 Google 시트 쓰기, 대규모 동시 접속은 검증 범위 밖이에요. 사이트가 사용하는 원본 계정과 자료는 포함하지 않아요.

## 용량 계획

사진 원본은 브라우저에서 긴 변을 1560px 이하로 조정해 JPEG로 변환해요. 이 프로젝트는 처음 배포할 때 별도 스토리지를 등록하지 않아도 되도록 PostgreSQL bytea 컬럼에 사진을 저장해요. 30명이 4장씩 올리면 120장이고 사진당 1.43MB를 가정한 단순 상한은 약 172MB예요. 재제출 전 보관하는 사진과 DB 자체 사용량은 추가돼요. 여러 학급에서 장기 운영할 때는 용량과 전송량을 확인하고, 필요하면 전용 비공개 객체 스토리지로 분리하세요.

[Node.js 버전](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) · [연결 풀](https://vercel.com/docs/functions/connection-pooling) · [Sheets 권한](https://developers.google.com/workspace/sheets/api/scopes) · [Gmail 전송](https://developers.google.com/workspace/gmail/api/guides/sending)
