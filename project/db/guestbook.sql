-- 방명록 글. 닉네임, IP 주소, 기기 정보는 저장하지 않는다.
create table if not exists guestbook (
  id bigint generated always as identity primary key,
  content text not null check (char_length(content) between 1 and 200),
  created_at timestamptz not null default now()
);
