-- ─────────────────────────────────────────────
-- 일요 책장 DB 설계 (초안)
-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 실행하면 표들이 만들어져요.
-- 공개 범위 기본값은 모두 'public'(전체공개)이에요.
-- ─────────────────────────────────────────────

create type visibility as enum ('public', 'friends', 'private');
create type accept_from as enum ('everyone', 'friends', 'none');
create type rec_status as enum ('inbox', 'bucket', 'done', 'dismissed');

-- 사용자 프로필 (로그인 계정 auth.users 와 1:1)
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text unique not null,          -- 책장 주소 /shelf/닉네임
  name text not null,
  bio text default '',
  is_creator boolean default false,       -- 미무주 채널 계정 표시
  -- 공개 설정 (기본 전체공개)
  shelf_visibility visibility default 'public',
  review_visibility visibility default 'public',
  bucket_visibility visibility default 'public',
  stamp_visibility visibility default 'public',
  accept_review_requests accept_from default 'everyone',
  accept_recommendations accept_from default 'friends',
  created_at timestamptz default now()
);

-- 팔로우 (follower 가 following 을 팔로우)
create table follows (
  follower uuid references profiles on delete cascade,
  following uuid references profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (follower, following),
  check (follower <> following)
);

-- 책 정보 (책 검색 API 결과를 저장해 두는 곳)
create table books (
  isbn text primary key,
  title text not null,
  author text,
  publisher text,
  cover_url text
);

-- 책장에 꽂힌 책
create table shelf_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete cascade not null,
  isbn text references books not null,
  year int not null default extract(year from now()),
  month int check (month between 1 and 12),
  one_line text default '',
  visibility visibility default 'public',
  created_at timestamptz default now(),
  unique (user_id, isbn, year)
);

-- "나도 읽었어" 도장
create table stamps (
  item_id uuid references shelf_items on delete cascade,
  user_id uuid references profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (item_id, user_id)
);

-- "후기 궁금해요" 신청
create table review_requests (
  item_id uuid references shelf_items on delete cascade,
  user_id uuid references profiles on delete cascade,
  created_at timestamptz default now(),
  primary key (item_id, user_id)
);

-- 박제된 후기 (책 한 권당 하나)
create table reviews (
  item_id uuid primary key references shelf_items on delete cascade,
  text text not null,
  requested_by uuid[] default '{}',       -- 신청했던 사람들 (박제 표시용)
  visibility visibility default 'public',
  created_at timestamptz default now()
);

-- 책 추천 쪽지 → 버킷리스트
create table recommendations (
  id uuid primary key default gen_random_uuid(),
  from_user uuid references profiles on delete cascade not null,
  to_user uuid references profiles on delete cascade not null,
  isbn text references books not null,
  note text default '',
  status rec_status default 'inbox',
  created_at timestamptz default now()
);

-- ── 공개 범위 규칙 (앱의 lib/permissions.js 와 같은 규칙) ──
create or replace function is_friend(a uuid, b uuid) returns boolean
language sql stable as $$
  select exists (select 1 from follows where follower = a and following = b)
     and exists (select 1 from follows where follower = b and following = a);
$$;

create or replace function can_view(owner uuid, level visibility) returns boolean
language sql stable as $$
  select owner = auth.uid()
      or level = 'public'
      or (level = 'friends' and is_friend(auth.uid(), owner));
$$;

-- ── 보안 정책(RLS): DB가 직접 공개 범위를 지켜 줘요 ──
alter table profiles enable row level security;
alter table follows enable row level security;
alter table books enable row level security;
alter table shelf_items enable row level security;
alter table stamps enable row level security;
alter table review_requests enable row level security;
alter table reviews enable row level security;
alter table recommendations enable row level security;

create policy "프로필은 누구나 조회" on profiles for select using (true);
create policy "내 프로필만 수정" on profiles for update using (id = auth.uid());
create policy "내 프로필 생성" on profiles for insert with check (id = auth.uid());

create policy "팔로우 조회" on follows for select using (true);
create policy "내 팔로우만 추가" on follows for insert with check (follower = auth.uid());
create policy "내 팔로우만 취소" on follows for delete using (follower = auth.uid());

create policy "책 정보 조회" on books for select using (true);
create policy "로그인하면 책 정보 추가" on books for insert with check (auth.uid() is not null);

create policy "책장 공개 범위대로 조회" on shelf_items for select using (
  can_view(user_id, (select shelf_visibility from profiles where id = user_id))
  and can_view(user_id, visibility)
);
create policy "내 책장만 관리" on shelf_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "도장 조회" on stamps for select using (true); -- 이름 표시 여부는 화면에서 stamp_visibility 로 처리
create policy "내 도장만 찍기" on stamps for insert with check (user_id = auth.uid());
create policy "내 도장만 지우기" on stamps for delete using (user_id = auth.uid());

create policy "후기 신청 조회" on review_requests for select using (true);
create policy "후기 신청하기" on review_requests for insert with check (user_id = auth.uid());
create policy "내 신청 취소" on review_requests for delete using (user_id = auth.uid());

create policy "후기 공개 범위대로 조회" on reviews for select using (
  can_view((select user_id from shelf_items where id = item_id), visibility)
);
create policy "내 책에만 후기 쓰기" on reviews for all using (
  (select user_id from shelf_items where id = item_id) = auth.uid()
);

create policy "주고받은 추천 조회" on recommendations for select using (
  from_user = auth.uid() or to_user = auth.uid()
  or can_view(to_user, (select bucket_visibility from profiles where id = to_user))
);
create policy "추천 보내기" on recommendations for insert with check (from_user = auth.uid());
create policy "받은 추천 상태 바꾸기" on recommendations for update using (to_user = auth.uid());
