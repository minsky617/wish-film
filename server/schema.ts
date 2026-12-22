// Only the server-side database role uses this schema. Rely on the table owner for access.
export const schema = `
create schema if not exists wish_film;
revoke all on schema wish_film from public;
create table if not exists wish_film.settings (
  version integer primary key,
  key_check text not null
);
create table if not exists wish_film.desks (
  id text primary key, prefix text unique not null, pin text not null,
  created timestamptz not null default now()
);
create table if not exists wish_film.desk_sessions (
  token text primary key, desk text not null references wish_film.desks on delete cascade,
  expires timestamptz not null
);
create index if not exists desk_session_expiry on wish_film.desk_sessions(expires);
create table if not exists wish_film.rooms (
  code text primary key, desk text not null references wish_film.desks on delete cascade,
  school text not null, class_name text not null, title text not null, closed boolean not null default false,
  seat_keys text not null, seats smallint not null check(seats between 1 and 99),
  created timestamptz not null default now()
);
create index if not exists owned_rooms on wish_film.rooms(desk);
create table if not exists wish_film.students (
  code text references wish_film.rooms on delete cascade, num smallint check(num between 1 and 99),
  name text not null, revision integer not null default 0,
  draft jsonb, sent jsonb, sent_at timestamptz, primary key(code,num)
);
create table if not exists wish_film.sessions (
  token text primary key, code text not null references wish_film.rooms on delete cascade,
  num smallint not null check(num between 0 and 99), expires timestamptz not null,
  parent text references wish_film.desk_sessions on delete cascade,
  check((num=0) = (parent is not null))
);
create index if not exists session_expiry on wish_film.sessions(expires);
create index if not exists session_class on wish_film.sessions(code,num);
create index if not exists session_parent on wish_film.sessions(parent);
create table if not exists wish_film.photos (
  code text not null, num smallint not null, id text not null,
  data bytea not null check(octet_length(data) between 4 and 1450000),
  created timestamptz not null default now(), primary key(code,num,id),
  foreign key(code,num) references wish_film.students on delete cascade
);
create table if not exists wish_film.limits (
  id text primary key, hits integer not null, expires timestamptz not null
);
create index if not exists limit_expiry on wish_film.limits(expires);
revoke all on all tables in schema wish_film from public;
alter table wish_film.settings enable row level security;
alter table wish_film.desks enable row level security;
alter table wish_film.desk_sessions enable row level security;
alter table wish_film.rooms enable row level security;
alter table wish_film.students enable row level security;
alter table wish_film.sessions enable row level security;
alter table wish_film.photos enable row level security;
alter table wish_film.limits enable row level security;
`
