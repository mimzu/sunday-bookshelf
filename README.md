# 📚 일요 책장 2026

올해 읽은 책을 책장에 꽂고, 서로의 책에 **"나도 읽었어" 도장**을 찍고,
궁금한 책엔 **후기를 신청**해서 **박제**하고, 친구에게 받은 **추천으로 2027 버킷리스트**를 만드는 서비스예요.
유튜브 채널 [미무주 mimuzu](https://www.youtube.com/@sundaybookclub)의 구독자들이 함께 쓰는 연말 책장이에요.

## 지금 상태

- ✅ 화면 뼈대 + **가짜(목업) 데이터**로 모든 기능을 눌러 볼 수 있어요 (새로고침하면 처음으로 돌아가요)
- ⏳ 로그인(카카오) / 데이터 저장 → Supabase 연결 예정
- ⏳ 책 검색 → `.env.local`에 카카오 API 키를 넣으면 `/api/books/search?q=제목` 이 동작해요

## 실행하기

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 열어요.

## 폴더 구조

```
app/
  page.js                 홈: 우리들의 책장
  shelf/[nickname]/page.js  한 사람의 책장 (팔로우, 책 추천, 버킷리스트)
  bucket/page.js          추천함 + 나의 2027 버킷리스트
  settings/page.js        공개 설정
  login/page.js           로그인 (자리만)
  api/books/search/route.js  책 검색 (카카오 API 키를 서버에서만 사용)
  globals.css             색·글꼴·공통 스타일
components/
  AppProvider.js          앱 데이터와 동작(도장, 후기 신청, 팔로우…)을 모아 둔 곳 ← Supabase 붙일 때 여기만 바꾸면 돼요
  BookCard.js (+ .module.css)  뒤집히는 책 카드
  Shelf.js / Header.js / BookCover.js
lib/
  mockData.js             가짜 데이터와 기본 공개 설정 (모두 전체공개)
  permissions.js          공개 범위 규칙 (전체공개 / 친구공개=맞팔 / 나만 보기)
supabase/
  schema.sql              DB 표 설계 + 공개 범위 보안 정책(RLS) 초안
```

## 기능 정리

| 기능 | 설명 |
|---|---|
| 책 카드 | 표지를 누르면 뒤집혀서 흰 종이 뒷면이 나와요 |
| 도장 | "나도 읽었어"를 누르면 내 이름 도장이 찍혀요. 도장 이름 비공개면 '익명'으로 보여요 |
| 후기 신청 → 박제 | "후기 궁금해요!" → 책 주인 카드에 "○명 기다려요" → 주인이 후기를 쓰면 신청자 이름과 함께 박제 |
| 팔로우 | 한쪽만 팔로우해도 돼요. 서로 팔로우하면 '친구' |
| 책 추천 | 기본은 친구(맞팔)끼리만 보낼 수 있어요 → 추천함 → 버킷리스트에 담기 |
| 공개 설정 | 기본값 전체공개. 책장 / 책별 / 후기 / 버킷리스트 / 도장 이름을 따로 바꿀 수 있어요 |

## 다음 할 일

1. Supabase 프로젝트 만들고 `supabase/schema.sql` 실행
2. 카카오 로그인 연결
3. `AppProvider.js`의 동작들을 Supabase 호출로 바꾸기
4. 책 추가 화면 만들기 (책 검색 → 책장에 꽂기)
5. 후기 신청·추천 보낼 때 상대의 '받기 설정'을 DB 정책에서도 검사하기
6. Vercel에 배포
