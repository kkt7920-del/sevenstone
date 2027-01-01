-- LAST GUARDIAN 경매장 · 1:1 거래 (Supabase / PostgreSQL)
-- 표는 아무도 직접 못 만진다. 게임은 아래 lg_* 함수로만 드나들고, 함수가 규칙을 모두 확인한다.
-- 물건과 돈은 올리는 순간 서버가 맡고, 오가는 것은 모두 우편함으로 돌려준다.
create table if not exists lg_player (id uuid primary key default gen_random_uuid(), tok text unique not null, name text not null default '가디언', cls text, lvl int, seen timestamptz not null default now(), made timestamptz not null default now());
create table if not exists lg_sale (id bigint generated always as identity primary key, seller uuid not null references lg_player, sname text not null, item jsonb not null, slot text not null, cls text, rar int not null, req int not null default 1, start int not null, buy int, bid int, bidder uuid references lg_player, bids int not null default 0, ends timestamptz not null, state text not null default 'open', made timestamptz not null default now());
create index if not exists lg_sale_open on lg_sale (ends) where state = 'open';
create index if not exists lg_sale_seller on lg_sale (seller, made desc);
create table if not exists lg_mail (id bigint generated always as identity primary key, pid uuid not null references lg_player, why text not null, item jsonb, gold int not null default 0, made timestamptz not null default now());
create index if not exists lg_mail_pid on lg_mail (pid, id);
create table if not exists lg_op (op uuid primary key, pid uuid not null, res jsonb, made timestamptz not null default now());
create table if not exists lg_trade (id bigint generated always as identity primary key, a uuid not null references lg_player, b uuid not null references lg_player, state text not null default 'ask', rev int not null default 1, ai jsonb not null default '[]', bi jsonb not null default '[]', ag int not null default 0, bg int not null default 0, aok boolean not null default false, bok boolean not null default false, at timestamptz not null default now(), made timestamptz not null default now());
create index if not exists lg_trade_a on lg_trade (a, id desc);
create index if not exists lg_trade_b on lg_trade (b, id desc);
alter table lg_player enable row level security; alter table lg_sale enable row level security; alter table lg_mail enable row level security; alter table lg_op enable row level security; alter table lg_trade enable row level security;
revoke all on lg_player, lg_sale, lg_mail, lg_op, lg_trade from public;
do $$ begin if exists (select 1 from pg_roles where rolname = 'anon') then revoke all on lg_player, lg_sale, lg_mail, lg_op, lg_trade from anon; end if; if exists (select 1 from pg_roles where rolname = 'authenticated') then revoke all on lg_player, lg_sale, lg_mail, lg_op, lg_trade from authenticated; end if; end $$;

create or replace function lg__no(m text) returns void language plpgsql as $$ begin raise exception '%', m using errcode = 'P0001'; end $$;
create or replace function lg__me(t text) returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare r uuid; begin if t is null or length(t) < 32 or length(t) > 80 then perform lg__no('접속 정보가 올바르지 않습니다'); end if;
  select id into r from lg_player where tok = encode(sha256(t::bytea), 'hex'); if r is null then perform lg__no('먼저 접속해 주세요'); end if; return r; end $$;
create or replace function lg__item(j jsonb) returns void language plpgsql immutable as $$
begin if j is null or jsonb_typeof(j) <> 'object' or length(j::text) > 6000 or j::text ~ '[<>]' or coalesce(j->>'slot','') not in ('weapon','offhand','neck','head','ear','belt','hands','armor','feet','ring','potion','stone')
   or coalesce(j->>'rar','') !~ '^[0-5]$' or length(coalesce(j->>'name','')) not between 1 and 90 or coalesce(j->>'req','1') !~ '^\d{1,3}$' or coalesce(j->>'n','1') !~ '^\d{1,3}$' then raise exception '거래할 수 없는 물건입니다' using errcode = 'P0001'; end if; end $$;
create or replace function lg__mail(p uuid, w text, j jsonb, g int) returns void language sql security definer set search_path = public, pg_temp as $$ insert into lg_mail (pid, why, item, gold) select p, w, j, coalesce(g,0) where j is not null or coalesce(g,0) > 0 $$;
-- 같은 부탁이 두 번 와도 한 번만 처리한다 (통신이 끊겨 다시 보낸 경우). 이미 했으면 그때 결과를 준다
create or replace function lg__op(o uuid, p uuid) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare r lg_op; begin if o is null then perform lg__no('잘못된 요청입니다'); end if; insert into lg_op (op, pid) values (o, p) on conflict (op) do nothing; if found then return null; end if;
  select * into r from lg_op where op = o; if r.pid <> p then perform lg__no('잘못된 요청입니다'); end if; return coalesce(r.res, '{}'::jsonb); end $$;
create or replace function lg__done(o uuid, r jsonb) returns jsonb language sql security definer set search_path = public, pg_temp as $$ update lg_op set res = r where op = o; select r $$;

-- 거래 창에 맡겨 둔 것을 주인에게 돌려준다 (side: a 또는 b)
create or replace function lg__back(t lg_trade, side text, w text) returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare j jsonb; begin if side = 'a' and t.aok then for j in select * from jsonb_array_elements(t.ai) loop perform lg__mail(t.a, w, j, 0); end loop; perform lg__mail(t.a, w, null, t.ag); end if;
  if side = 'b' and t.bok then for j in select * from jsonb_array_elements(t.bi) loop perform lg__mail(t.b, w, j, 0); end loop; perform lg__mail(t.b, w, null, t.bg); end if; end $$;
-- 기한이 끝난 경매와 내버려 둔 거래를 마무리한다. 누가 무엇을 부르든 먼저 돈다
create or replace function lg__settle() returns void language plpgsql security definer set search_path = public, pg_temp as $$
declare s lg_sale; t lg_trade; begin
  for s in select * from lg_sale where state = 'open' and ends <= now() order by ends limit 40 for update skip locked loop
    if s.bidder is null then update lg_sale set state = 'back' where id = s.id; perform lg__mail(s.seller, '경매 유찰', s.item, 0);
    else update lg_sale set state = 'sold' where id = s.id; perform lg__mail(s.bidder, '경매 낙찰', s.item, 0); perform lg__mail(s.seller, '판매 대금 · ' || (s.item->>'name'), null, s.bid - s.bid / 20); end if; end loop;
  for t in select * from lg_trade where state in ('ask','on') and at < now() - (case when state = 'ask' then interval '60 seconds' else interval '5 minutes' end) order by id limit 20 for update skip locked loop
    update lg_trade set state = 'end' where id = t.id; perform lg__back(t, 'a', '거래 취소'); perform lg__back(t, 'b', '거래 취소'); end loop; end $$;

create or replace function lg__sale(s lg_sale, p uuid) returns jsonb language sql stable as $$ select jsonb_build_object('id', s.id, 'item', s.item, 'sname', s.sname, 'start', s.start, 'buy', s.buy, 'bid', s.bid, 'bids', s.bids, 'state', s.state, 'left', greatest(0, extract(epoch from s.ends - now())::int), 'mine', s.seller = p, 'top', coalesce(s.bidder = p, false)) $$;
create or replace function lg__trade(t lg_trade, p uuid) returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('id', t.id, 'state', t.state, 'rev', t.rev, 'host', t.a = p, 'who', o.name, 'cls', o.cls, 'lvl', o.lvl, 'left', greatest(0, extract(epoch from t.at + (case when t.state = 'ask' then interval '60 seconds' else interval '5 minutes' end) - now())::int),
    'me', case when t.a = p then jsonb_build_object('items', t.ai, 'gold', t.ag, 'ok', t.aok) else jsonb_build_object('items', t.bi, 'gold', t.bg, 'ok', t.bok) end, 'you', case when t.a = p then jsonb_build_object('items', t.bi, 'gold', t.bg, 'ok', t.bok) else jsonb_build_object('items', t.ai, 'gold', t.ag, 'ok', t.aok) end)
  from lg_player o where o.id = case when t.a = p then t.b else t.a end $$;

-- 접속 알림 겸 새 소식: 우편 수, 들어온 거래 신청, 하고 있는 거래
create or replace function lg_hello(tok text, name text, cls text, lvl int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid; h text; t lg_trade; n text; begin if tok is null or length(tok) not between 32 and 80 then perform lg__no('접속 정보가 올바르지 않습니다'); end if; h := encode(sha256(tok::bytea), 'hex');
  n := coalesce(nullif(left(regexp_replace(coalesce(name,''), '[<>&"''`\\]', '', 'g'), 10), ''), '가디언');
  insert into lg_player as q (tok, name, cls, lvl) values (h, n, left(lg_hello.cls, 10), least(greatest(coalesce(lg_hello.lvl,1),1),999)) on conflict on constraint lg_player_tok_key do update set name = excluded.name, cls = excluded.cls, lvl = excluded.lvl, seen = now() returning q.id into p;
  perform lg__settle(); if random() < .01 then delete from lg_op where made < now() - interval '14 days'; delete from lg_trade where state in ('end','done') and made < now() - interval '14 days'; delete from lg_sale where state <> 'open' and made < now() - interval '30 days'; end if;
  select * into t from lg_trade x where (x.a = p or x.b = p) and x.state in ('ask','on') order by x.id desc limit 1;
  return jsonb_build_object('mail', (select count(*) from lg_mail m where m.pid = p), 'trade', case when t.id is null then null else lg__trade(t, p) end); end $$;

create or replace function lg_sell(tok text, op uuid, item jsonb, start int, buy int, hours int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); r jsonb; i bigint; begin r := lg__op(lg_sell.op, p); if r is not null then return r; end if; perform lg__item(lg_sell.item);
  if start is null or start not between 1 and 100000000 then perform lg__no('시작 가격은 1냥에서 1억 냥까지입니다'); end if; if buy is not null and (buy < start or buy > 100000000) then perform lg__no('즉시 구매 가격은 시작 가격보다 낮을 수 없습니다'); end if;
  if hours is null or hours not in (12, 24, 48) then perform lg__no('기간을 골라 주세요'); end if; perform 1 from lg_player where id = p for update; if (select count(*) from lg_sale where seller = p and state = 'open') >= 20 then perform lg__no('한 번에 20개까지 올릴 수 있습니다'); end if;
  insert into lg_sale (seller, sname, item, slot, cls, rar, req, start, buy, ends) select p, q.name, lg_sell.item, lg_sell.item->>'slot', lg_sell.item->>'cls', (lg_sell.item->>'rar')::int, coalesce((lg_sell.item->>'req')::int, 1), lg_sell.start, lg_sell.buy, now() + make_interval(hours => lg_sell.hours) from lg_player q where q.id = p returning id into i;
  return lg__done(lg_sell.op, jsonb_build_object('id', i)); end $$;

create or replace function lg_list(tok text, slot text, cls text, rar int, word text, sort text, page int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); begin perform lg__settle(); return (select coalesce(jsonb_agg(lg__sale(z, p)), '[]') from (select s.* from lg_sale s where s.state = 'open' and s.ends > now() and (lg_list.slot is null or s.slot = lg_list.slot) and (lg_list.cls is null or s.cls = lg_list.cls or s.cls is null) and (lg_list.rar is null or s.rar = lg_list.rar) and (coalesce(word,'') = '' or position(left(word, 20) in s.item->>'name') > 0)
    order by case when lg_list.sort = 'cheap' then coalesce(s.bid, s.start) end, case when lg_list.sort = 'new' then -s.id end, s.ends, s.id limit 31 offset greatest(0, least(coalesce(page,0), 200)) * 30) z); end $$;
create or replace function lg_mine(tok text) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); begin perform lg__settle(); return jsonb_build_object('sell', (select coalesce(jsonb_agg(lg__sale(z, p)), '[]') from (select * from lg_sale where seller = p and (state = 'open' or made > now() - interval '3 days') order by (state = 'open') desc, id desc limit 40) z), 'bid', (select coalesce(jsonb_agg(lg__sale(z, p)), '[]') from (select * from lg_sale where bidder = p and state = 'open' order by ends limit 40) z)); end $$;

create or replace function lg_bid(tok text, op uuid, sale bigint, gold int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); r jsonb; s lg_sale; need int; begin r := lg__op(lg_bid.op, p); if r is not null then return r; end if; select * into s from lg_sale where id = sale for update;
  if s.id is null or s.state <> 'open' or s.ends <= now() then perform lg__no('이미 끝난 경매입니다'); end if; if s.seller = p then perform lg__no('내가 올린 물건에는 입찰할 수 없습니다'); end if;
  need := case when s.bid is null then s.start else s.bid + greatest(1, ceil(s.bid * .05)::int) end; if s.buy is not null then need := least(need, s.buy); end if;
  if gold is null or gold < need then perform lg__no('지금은 ' || need || '냥부터 입찰할 수 있습니다'); end if; if s.buy is not null and gold > s.buy then perform lg__no('즉시 구매 가격이 더 낮습니다'); end if; if gold > 100000000 then perform lg__no('1억 냥까지 입찰할 수 있습니다'); end if;
  if s.bidder = p and (s.buy is null or gold < s.buy) then perform lg__no('이미 가장 높은 값을 불렀습니다'); end if;
  if s.bidder is not null then perform lg__mail(s.bidder, (case when s.bidder = p then '앞선 입찰금 · ' else '더 높은 입찰이 들어옴 · ' end) || (s.item->>'name'), null, s.bid); end if;
  if s.buy is not null and gold = s.buy then update lg_sale set bid = gold, bidder = p, bids = bids + 1, state = 'sold', ends = now() where id = s.id; perform lg__mail(p, '즉시 구매', s.item, 0); perform lg__mail(s.seller, '판매 대금 · ' || (s.item->>'name'), null, gold - gold / 20); return lg__done(lg_bid.op, jsonb_build_object('got', true)); end if;
  update lg_sale set bid = gold, bidder = p, bids = bids + 1, ends = greatest(ends, now() + interval '2 minutes') where id = s.id; return lg__done(lg_bid.op, jsonb_build_object('got', false)); end $$;
create or replace function lg_cancel(tok text, sale bigint) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); s lg_sale; begin select * into s from lg_sale where id = sale for update; if s.id is null or s.seller <> p then perform lg__no('내가 올린 물건이 아닙니다'); end if; if s.state <> 'open' or s.ends <= now() then perform lg__no('이미 끝난 경매입니다'); end if; if s.bidder is not null then perform lg__no('입찰이 들어온 물건은 거둘 수 없습니다'); end if;
  update lg_sale set state = 'back' where id = s.id; perform lg__mail(p, '경매 취소', s.item, 0); return '{}'; end $$;

create or replace function lg_mail(tok text) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); begin perform lg__settle(); return (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'why', z.why, 'item', z.item, 'gold', z.gold, 'ago', extract(epoch from now() - z.made)::int) order by z.id), '[]') from (select * from lg_mail where pid = p order by id limit 60) z); end $$;
create or replace function lg_ack(tok text, ids bigint[]) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); begin delete from lg_mail where pid = p and id = any(ids); return '{}'; end $$;

-- 1:1 거래
create or replace function lg_people(tok text, word text) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); begin return (select coalesce(jsonb_agg(jsonb_build_object('id', z.id, 'name', z.name, 'cls', z.cls, 'lvl', z.lvl)), '[]') from (select * from lg_player where id <> p and seen > now() - interval '45 seconds' and (coalesce(word,'') = '' or position(left(word,10) in name) > 0) order by seen desc limit 30) z); end $$;
create or replace function lg_ask(tok text, who uuid) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade; begin perform lg__settle(); if who is null or who = p then perform lg__no('나와는 거래할 수 없습니다'); end if; perform 1 from lg_player where id in (p, who) order by id for update;
  if not exists (select 1 from lg_player where id = who and seen > now() - interval '60 seconds') then perform lg__no('지금 접속해 있지 않습니다'); end if;
  if exists (select 1 from lg_trade where state in ('ask','on') and (a = p or b = p)) then perform lg__no('이미 하고 있는 거래가 있습니다'); end if; if exists (select 1 from lg_trade where state in ('ask','on') and (a = who or b = who)) then perform lg__no('상대가 다른 거래를 하고 있습니다'); end if;
  insert into lg_trade (a, b) values (p, who) returning * into t; return lg__trade(t, p); end $$;
create or replace function lg__mine(tok text, trade bigint) returns lg_trade language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade; begin select * into t from lg_trade where id = trade and (a = p or b = p) for update; if t.id is null then perform lg__no('없는 거래입니다'); end if; return t; end $$;
create or replace function lg_trade_get(tok text, trade bigint) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade; begin perform lg__settle(); select * into t from lg_trade where id = trade and (a = p or b = p); if t.id is null then perform lg__no('없는 거래입니다'); end if; update lg_player set seen = now() where id = p and seen < now() - interval '10 seconds'; return lg__trade(t, p); end $$;
create or replace function lg_trade_yes(tok text, trade bigint) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade := lg__mine(tok, trade); begin if t.state = 'on' then return lg__trade(t, p); end if; if t.state <> 'ask' or t.b <> p then perform lg__no('받을 수 없는 거래입니다'); end if; update lg_trade set state = 'on', at = now() where id = t.id returning * into t; return lg__trade(t, p); end $$;
create or replace function lg_trade_end(tok text, trade bigint) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade := lg__mine(tok, trade); begin if t.state in ('ask','on') then update lg_trade set state = 'end' where id = t.id; perform lg__back(t, 'a', '거래 취소'); perform lg__back(t, 'b', '거래 취소'); end if; select * into t from lg_trade where id = t.id; return lg__trade(t, p); end $$;
-- 올릴 것을 바꾸면 두 사람의 확정이 모두 풀리고, 맡겨 둔 것은 우편으로 돌아간다
create or replace function lg_trade_put(tok text, trade bigint, items jsonb, gold int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); t lg_trade := lg__mine(tok, trade); j jsonb; begin if t.state <> 'on' then perform lg__no('끝난 거래입니다'); end if; if items is null or jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 8 then perform lg__no('한 번에 8개까지 올릴 수 있습니다'); end if; for j in select * from jsonb_array_elements(items) loop perform lg__item(j); end loop;
  if gold is null or gold not between 0 and 100000000 then perform lg__no('금액이 올바르지 않습니다'); end if; perform lg__back(t, 'a', '거래 내용이 바뀌어 돌려받음'); perform lg__back(t, 'b', '거래 내용이 바뀌어 돌려받음');
  if t.a = p then update lg_trade set ai = items, ag = gold, aok = false, bok = false, rev = rev + 1, at = now() where id = t.id returning * into t; else update lg_trade set bi = items, bg = gold, aok = false, bok = false, rev = rev + 1, at = now() where id = t.id returning * into t; end if; return lg__trade(t, p); end $$;
-- 확정: 이때 올린 것을 서버가 맡는다. 둘 다 같은 내용(rev)에 확정하면 바로 맞바꾼다
create or replace function lg_trade_ok(tok text, op uuid, trade bigint, rev int) returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare p uuid := lg__me(tok); r jsonb; t lg_trade; j jsonb; begin r := lg__op(lg_trade_ok.op, p); if r is not null then return r; end if; t := lg__mine(tok, trade); if t.state <> 'on' then perform lg__no('끝난 거래입니다'); end if; if t.rev <> lg_trade_ok.rev then perform lg__no('거래 내용이 바뀌었습니다. 다시 확인해 주세요'); end if;
  if (t.a = p and t.aok) or (t.b = p and t.bok) then perform lg__no('이미 확정했습니다'); end if; if t.ai = '[]' and t.bi = '[]' and t.ag = 0 and t.bg = 0 then perform lg__no('올린 것이 없습니다'); end if;
  if t.a = p then update lg_trade set aok = true, at = now() where id = t.id returning * into t; else update lg_trade set bok = true, at = now() where id = t.id returning * into t; end if;
  if t.aok and t.bok then update lg_trade set state = 'done' where id = t.id returning * into t; for j in select * from jsonb_array_elements(t.ai) loop perform lg__mail(t.b, '거래로 받음', j, 0); end loop; for j in select * from jsonb_array_elements(t.bi) loop perform lg__mail(t.a, '거래로 받음', j, 0); end loop; perform lg__mail(t.b, '거래로 받음', null, t.ag); perform lg__mail(t.a, '거래로 받음', null, t.bg); end if;
  return lg__done(lg_trade_ok.op, lg__trade(t, p)); end $$;

-- 안쪽 함수(lg__*)는 밖에서 못 부르게 막고, 게임이 쓰는 함수만 연다
do $$ declare f record; begin for f in select p.oid::regprocedure::text s, p.proname n from pg_proc p join pg_namespace x on x.oid = p.pronamespace where x.nspname = 'public' and p.proname like 'lg\_%' loop
  execute 'revoke all on function ' || f.s || ' from public'; if exists (select 1 from pg_roles where rolname = 'anon') then execute 'revoke all on function ' || f.s || ' from anon, authenticated'; if f.n not like 'lg\_\_%' then execute 'grant execute on function ' || f.s || ' to anon'; end if; end if; end loop; end $$;

alter function lg__item(jsonb) set search_path = public, pg_temp; alter function lg__no(text) set search_path = public, pg_temp; alter function lg__sale(lg_sale, uuid) set search_path = public, pg_temp;
