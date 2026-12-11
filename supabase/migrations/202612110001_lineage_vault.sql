create extension if not exists pgcrypto;

create type public.family_role as enum (
  'owner', 'steward', 'editor', 'contributor', 'member', 'viewer'
);

create type public.relationship_type as enum (
  'biological_parent', 'adoptive_parent', 'step_parent', 'guardian',
  'spouse', 'partner', 'former_spouse', 'sibling'
);

create type public.vote_choice as enum ('approve', 'decline', 'abstain');

create type public.access_request_status as enum (
  'pending', 'approved', 'declined', 'expired', 'withdrawn'
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  birth_date date,
  locale text not null default 'en' check (locale in ('en', 'sw')),
  last_active_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  created_by uuid not null references auth.users(id),
  voter_active_months integer not null default 12 check (voter_active_months > 0),
  request_expiry_days integer not null default 14 check (request_expiry_days between 1 and 90),
  created_at timestamptz not null default now()
);

create table public.persons (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  names jsonb not null default '{}'::jsonb
    check (jsonb_typeof(names) = 'object'),
  sex text,
  gender text,
  birth_date date,
  birth_date_precision text not null default 'day'
    check (birth_date_precision in ('day', 'month', 'year', 'unknown')),
  birth_date_circa boolean not null default false,
  birth_date_note text,
  death_date date,
  death_date_precision text not null default 'day'
    check (death_date_precision in ('day', 'month', 'year', 'unknown')),
  death_date_circa boolean not null default false,
  death_date_note text,
  birth_place text,
  death_place text,
  is_living boolean,
  bio text,
  career text,
  education jsonb not null default '[]'::jsonb
    check (jsonb_typeof(education) = 'array'),
  major_decisions jsonb not null default '[]'::jsonb
    check (jsonb_typeof(major_decisions) = 'array'),
  languages text[] not null default '{}',
  cultural_notes text,
  linked_user_id uuid references auth.users(id) on delete set null,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (family_id, id),
  check (death_date is null or birth_date is null or death_date >= birth_date)
);

create unique index persons_one_claimed_profile_per_family
  on public.persons (family_id, linked_user_id)
  where linked_user_id is not null;

create table public.memberships (
  family_id uuid not null references public.families(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.family_role not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id)
);

create table public.relationships (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  from_person_id uuid not null references public.persons(id) on delete cascade,
  to_person_id uuid not null references public.persons(id) on delete cascade,
  type public.relationship_type not null,
  certainty text not null default 'confirmed' check (certainty in ('confirmed', 'uncertain')),
  start_date date,
  end_date date,
  notes text,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check (from_person_id <> to_person_id),
  check (end_date is null or start_date is null or end_date >= start_date),
  unique (from_person_id, to_person_id, type),
  constraint relationship_people_same_family
    foreign key (family_id, from_person_id) references public.persons(family_id, id),
  constraint relationship_other_person_same_family
    foreign key (family_id, to_person_id) references public.persons(family_id, id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  email text,
  phone text,
  role public.family_role not null default 'member',
  invited_by uuid not null references auth.users(id),
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_by uuid references auth.users(id),
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null),
  check (role in ('member', 'contributor', 'editor')),
  check (accepted_at is null or accepted_by is not null)
);

create table public.access_requests (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  candidate_name text not null check (length(trim(candidate_name)) between 1 and 160),
  candidate_email text,
  candidate_phone text,
  candidate_user_id uuid references auth.users(id),
  relationship_to_family text not null check (length(trim(relationship_to_family)) between 1 and 240),
  reason text not null check (length(trim(reason)) between 1 and 2000),
  proposed_by uuid not null references auth.users(id),
  status public.access_request_status not null default 'pending',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  check (candidate_email is not null or candidate_phone is not null),
  check ((status = 'pending') = (closed_at is null))
);

create index access_requests_pending_expiry
  on public.access_requests (expires_at) where status = 'pending';

create table public.access_votes (
  access_request_id uuid not null references public.access_requests(id) on delete cascade,
  voter_id uuid not null references auth.users(id) on delete cascade,
  choice public.vote_choice not null,
  updated_at timestamptz not null default now(),
  primary key (access_request_id, voter_id)
);

alter table public.memberships
  add column viewer_access_request_id uuid unique
    references public.access_requests(id) on delete set null;

create table public.media (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  kind text not null check (kind in ('photo', 'video', 'audio', 'document')),
  object_key text not null unique,
  caption text,
  captured_at date,
  location text,
  tagged_person_ids uuid[] not null default '{}',
  uploaded_by uuid not null references auth.users(id),
  consent_status text not null default 'pending'
    check (consent_status in ('pending', 'granted', 'denied', 'not_required')),
  created_at timestamptz not null default now()
);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  body text,
  audio_object_key text,
  video_object_key text,
  transcript text,
  language text not null default 'en',
  linked_person_ids uuid[] not null default '{}',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.traditions (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  category text not null check (category in ('custom', 'recipe', 'ceremony', 'proverb', 'migration', 'other')),
  description text not null,
  language text not null default 'en',
  linked_person_ids uuid[] not null default '{}',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  title text not null,
  description text,
  event_date date,
  event_date_circa boolean not null default false,
  place text,
  latitude double precision,
  longitude double precision,
  linked_person_ids uuid[] not null default '{}',
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  check ((latitude is null) = (longitude is null)),
  check (latitude is null or latitude between -90 and 90),
  check (longitude is null or longitude between -180 and 180)
);

create table public.audit_log (
  id bigint generated always as identity primary key,
  family_id uuid not null references public.families(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  person_id uuid references public.persons(id) on delete set null,
  media_id uuid references public.media(id) on delete cascade,
  consented_by uuid not null references auth.users(id),
  status text not null check (status in ('granted', 'withdrawn')),
  scope text not null,
  recorded_at timestamptz not null default now(),
  check (person_id is not null or media_id is not null)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.is_family_member(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.family_id = target_family_id and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.can_manage_family(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.memberships m
    where m.family_id = target_family_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'steward')
  );
$$;

create or replace function public._is_eligible_voter(target_family_id uuid, target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.memberships m
    join public.profiles p on p.id = m.user_id
    join auth.users u on u.id = m.user_id
    join public.persons person
      on person.family_id = m.family_id and person.linked_user_id = m.user_id
    join public.families f on f.id = m.family_id
    where m.family_id = target_family_id
      and m.user_id = target_user_id
      and p.birth_date <= (current_date - interval '18 years')::date
      and p.last_active_at >= now() - make_interval(months => f.voter_active_months)
      and (u.phone_confirmed_at is not null or u.email_confirmed_at is not null)
  );
$$;

create or replace function public.is_eligible_voter(target_family_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public._is_eligible_voter(target_family_id, (select auth.uid()));
$$;

create or replace function public.can_read_access_votes(target_request_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.access_requests r
    where r.id = target_request_id
      and public._is_eligible_voter(r.family_id, (select auth.uid()))
  );
$$;

create or replace function public.list_access_requests(target_family_id uuid)
returns table (
  id uuid,
  candidate_name text,
  relationship_to_family text,
  reason text,
  status public.access_request_status,
  expires_at timestamptz,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_family_member(target_family_id) then
    raise exception 'Family membership is required';
  end if;

  return query
  select r.id, r.candidate_name, r.relationship_to_family, r.reason,
         r.status, r.expires_at, r.created_at
  from public.access_requests r
  where r.family_id = target_family_id
  order by r.created_at desc;
end;
$$;

create or replace function public.create_family(family_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_family_id uuid;
begin
  if auth.uid() is null or length(trim(family_name)) not between 1 and 120 then
    raise exception 'A signed-in user and valid family name are required';
  end if;

  insert into public.families (name, created_by)
  values (trim(family_name), auth.uid())
  returning id into new_family_id;

  insert into public.memberships (family_id, user_id, role)
  values (new_family_id, auth.uid(), 'owner');

  insert into public.audit_log (family_id, actor_id, action, entity_type, entity_id)
  values (new_family_id, auth.uid(), 'family.created', 'family', new_family_id);

  return new_family_id;
end;
$$;

create or replace function public.prevent_direct_person_claim()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.linked_user_id is not null then
    raise exception 'Use the profile claim flow to link a person';
  end if;
  if tg_op = 'UPDATE' and new.linked_user_id is distinct from old.linked_user_id then
    raise exception 'Use the profile claim flow to link a person';
  end if;
  return new;
end;
$$;

create trigger prevent_direct_person_claim
  before insert or update of linked_user_id on public.persons
  for each row execute procedure public.prevent_direct_person_claim();

create or replace function public.propose_viewer_access(
  target_family_id uuid,
  proposed_name text,
  proposed_email text,
  proposed_phone text,
  proposed_relationship text,
  proposed_reason text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_request_id uuid;
  expiry_days integer;
begin
  if not exists (
    select 1 from public.memberships m
    where m.family_id = target_family_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'steward', 'editor', 'contributor', 'member')
  ) then
    raise exception 'Only family members may propose viewer access';
  end if;

  if (proposed_email is null and proposed_phone is null)
     or length(trim(proposed_name)) not between 1 and 160
     or length(trim(proposed_relationship)) not between 1 and 240
     or length(trim(proposed_reason)) not between 1 and 2000
     or (proposed_phone is not null and proposed_phone !~ '^\+[1-9][0-9]{7,14}$') then
    raise exception 'Candidate contact, name, relationship and reason are required';
  end if;

  if exists (
    select 1
    from public.memberships m
    join auth.users u on u.id = m.user_id
    where m.family_id = target_family_id
      and (
        (proposed_phone is not null and u.phone = trim(proposed_phone))
        or (proposed_email is not null and lower(u.email) = lower(trim(proposed_email)))
      )
  ) then
    raise exception 'The proposed candidate is already a family member';
  end if;

  if exists (
    select 1 from public.access_requests r
    where r.family_id = target_family_id and r.status = 'pending'
      and (
        (proposed_phone is not null and r.candidate_phone = trim(proposed_phone))
        or (proposed_email is not null and r.candidate_email = lower(trim(proposed_email)))
      )
  ) then
    raise exception 'A pending request already exists for this candidate';
  end if;

  select f.request_expiry_days into expiry_days
  from public.families f where f.id = target_family_id;
  if expiry_days is null then raise exception 'Family not found'; end if;

  insert into public.access_requests (
    family_id, candidate_name, candidate_email, candidate_phone,
    relationship_to_family, reason, proposed_by, expires_at
  ) values (
    target_family_id, trim(proposed_name), nullif(lower(trim(proposed_email)), ''),
    nullif(trim(proposed_phone), ''), trim(proposed_relationship),
    trim(proposed_reason), auth.uid(), now() + make_interval(days => expiry_days)
  ) returning id into new_request_id;

  insert into public.notifications (family_id, recipient_id, kind, payload)
  select target_family_id, m.user_id, 'viewer_access_vote',
         jsonb_build_object('access_request_id', new_request_id)
  from public.memberships m
  join public.profiles p on p.id = m.user_id
  join auth.users u on u.id = m.user_id
  join public.persons person
    on person.family_id = m.family_id and person.linked_user_id = m.user_id
  join public.families f on f.id = m.family_id
  where m.family_id = target_family_id
    and p.birth_date <= (current_date - interval '18 years')::date
    and p.last_active_at >= now() - make_interval(months => f.voter_active_months)
    and (u.phone_confirmed_at is not null or u.email_confirmed_at is not null);

  insert into public.audit_log (family_id, actor_id, action, entity_type, entity_id)
  values (target_family_id, auth.uid(), 'viewer_access.proposed', 'access_request', new_request_id);

  return new_request_id;
end;
$$;

create or replace function public.cast_access_vote(
  target_request_id uuid,
  vote public.vote_choice
)
returns public.access_request_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.access_requests%rowtype;
  eligible_count integer;
  approval_count integer;
  required_count integer;
  next_status public.access_request_status;
begin
  select * into request_row
  from public.access_requests
  where id = target_request_id
  for update;

  if not found then raise exception 'Access request not found'; end if;
  if request_row.status <> 'pending' then
    raise exception 'Voting is closed';
  end if;
  if request_row.expires_at <= now() then
    update public.access_requests
    set status = 'expired', closed_at = now()
    where id = target_request_id;
    insert into public.audit_log (family_id, actor_id, action, entity_type, entity_id)
    values (request_row.family_id, null, 'viewer_access.expired', 'access_request', target_request_id);
    insert into public.notifications (family_id, recipient_id, kind, payload)
    select request_row.family_id, m.user_id, 'viewer_access_closed',
           jsonb_build_object('access_request_id', target_request_id, 'status', 'expired')
    from public.memberships m where m.family_id = request_row.family_id;
    return 'expired';
  end if;
  if not public._is_eligible_voter(request_row.family_id, auth.uid()) then
    raise exception 'Only eligible, verified adult members may vote';
  end if;

  insert into public.access_votes (access_request_id, voter_id, choice)
  values (target_request_id, auth.uid(), vote)
  on conflict (access_request_id, voter_id)
  do update set choice = excluded.choice, updated_at = now();

  insert into public.audit_log (family_id, actor_id, action, entity_type, entity_id, details)
  values (
    request_row.family_id, auth.uid(), 'viewer_access.vote', 'access_request',
    target_request_id, jsonb_build_object('choice', vote)
  );

  select count(*) into eligible_count
  from public.memberships m
  where m.family_id = request_row.family_id
    and public._is_eligible_voter(m.family_id, m.user_id);

  select count(*) into approval_count
  from public.access_votes v
  join public.memberships m
    on m.family_id = request_row.family_id and m.user_id = v.voter_id
  where v.access_request_id = target_request_id
    and v.choice = 'approve'
    and public._is_eligible_voter(m.family_id, m.user_id);

  select greatest(2, ceil(0.20 * eligible_count)::integer)
  into required_count;

  next_status := request_row.status;
  if approval_count >= required_count then
    next_status := 'approved';
  end if;

  if next_status <> request_row.status then
    update public.access_requests
    set status = next_status, closed_at = now()
    where id = target_request_id;
    insert into public.audit_log (family_id, actor_id, action, entity_type, entity_id, details)
    values (
      request_row.family_id, auth.uid(), 'viewer_access.' || next_status::text,
      'access_request', target_request_id,
      jsonb_build_object('eligible_voters', eligible_count, 'approvals', approval_count, 'required', required_count)
    );
    insert into public.notifications (family_id, recipient_id, kind, payload)
    select request_row.family_id, m.user_id, 'viewer_access_closed',
           jsonb_build_object('access_request_id', target_request_id, 'status', next_status)
    from public.memberships m where m.family_id = request_row.family_id;
  end if;

  return next_status;
end;
$$;

create or replace function public.expire_access_requests()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected integer;
  expired_request record;
begin
  affected := 0;
  for expired_request in
    update public.access_requests
    set status = 'expired', closed_at = now()
    where status = 'pending' and expires_at <= now()
    returning id, family_id
  loop
    insert into public.audit_log (family_id, action, entity_type, entity_id)
    values (expired_request.family_id, 'viewer_access.expired', 'access_request', expired_request.id);
    insert into public.notifications (family_id, recipient_id, kind, payload)
    select expired_request.family_id, m.user_id, 'viewer_access_closed',
           jsonb_build_object('access_request_id', expired_request.id, 'status', 'expired')
    from public.memberships m where m.family_id = expired_request.family_id;
    affected := affected + 1;
  end loop;
  return affected;
end;
$$;

create or replace function public.touch_activity()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set last_active_at = now()
  where id = (select auth.uid());
$$;

create or replace function public.claim_approved_viewer_access(target_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  request_row public.access_requests%rowtype;
  auth_user auth.users%rowtype;
begin
  select * into request_row from public.access_requests
  where id = target_request_id for update;
  if not found or request_row.status <> 'approved' then
    raise exception 'An approved viewer request is required';
  end if;

  select * into auth_user from auth.users where id = auth.uid();
  if (request_row.candidate_phone is null
      or request_row.candidate_phone <> auth_user.phone
      or auth_user.phone_confirmed_at is null)
     and (request_row.candidate_email is null
      or lower(request_row.candidate_email) <> lower(auth_user.email)
      or auth_user.email_confirmed_at is null) then
    raise exception 'The signed-in verified contact does not match the candidate';
  end if;
  if exists (select 1 from public.memberships m
      where m.family_id = request_row.family_id and m.user_id = auth.uid()) then
    raise exception 'This user is already a family member';
  end if;

  update public.access_requests
  set candidate_user_id = auth.uid()
  where id = target_request_id and candidate_user_id is null;
  if not found then raise exception 'Viewer access has already been claimed'; end if;

  insert into public.memberships (family_id, user_id, role, viewer_access_request_id)
  values (request_row.family_id, auth.uid(), 'viewer', target_request_id);
end;
$$;

create or replace function public.claim_person(target_person_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_family_id uuid;
begin
  select family_id into target_family_id
  from public.persons where id = target_person_id and linked_user_id is null
  for update;
  if not found then raise exception 'Person is unavailable to claim'; end if;
  if not public.is_family_member(target_family_id) then
    raise exception 'Join the family before claiming a person';
  end if;

  update public.persons
  set linked_user_id = auth.uid(), updated_at = now()
  where id = target_person_id and linked_user_id is null;
  if not found then raise exception 'Person has already been claimed'; end if;
end;
$$;

create or replace function public.bootstrap_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.bootstrap_profile();

alter table public.profiles enable row level security;
alter table public.families enable row level security;
alter table public.persons enable row level security;
alter table public.memberships enable row level security;
alter table public.relationships enable row level security;
alter table public.invitations enable row level security;
alter table public.access_requests enable row level security;
alter table public.access_votes enable row level security;
alter table public.media enable row level security;
alter table public.stories enable row level security;
alter table public.traditions enable row level security;
alter table public.events enable row level security;
alter table public.audit_log enable row level security;
alter table public.consent_records enable row level security;
alter table public.notifications enable row level security;

create policy "Users read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Users update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "Members read families" on public.families
  for select to authenticated using (public.is_family_member(id));
create policy "Stewards update families" on public.families
  for update to authenticated using (public.can_manage_family(id))
  with check (public.can_manage_family(id));

create policy "Members read persons" on public.persons
  for select to authenticated using (public.is_family_member(family_id));
create policy "Editors create persons" on public.persons
  for insert to authenticated with check (
    exists (select 1 from public.memberships m
      where m.family_id = public.persons.family_id and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward', 'editor', 'contributor'))
    and created_by = (select auth.uid())
  );
create policy "Editors update persons" on public.persons
  for update to authenticated using (
    exists (select 1 from public.memberships m
      where m.family_id = public.persons.family_id and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (public.is_family_member(family_id));

create policy "Members read memberships" on public.memberships
  for select to authenticated using (public.is_family_member(family_id));
create policy "Stewards manage memberships" on public.memberships
  for all to authenticated using (
    public.can_manage_family(family_id) and role <> 'viewer'
  )
  with check (
    public.can_manage_family(family_id) and role <> 'viewer'
  );

create policy "Members read relationships" on public.relationships
  for select to authenticated using (public.is_family_member(family_id));
create policy "Editors manage relationships" on public.relationships
  for all to authenticated using (
    exists (select 1 from public.memberships m where m.family_id = public.relationships.family_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (public.is_family_member(family_id) and created_by = (select auth.uid()));

create policy "Members read invitations" on public.invitations
  for select to authenticated using (public.is_family_member(family_id));
create policy "Stewards manage invitations" on public.invitations
  for all to authenticated using (public.can_manage_family(family_id))
  with check (public.can_manage_family(family_id));

create policy "Members read access requests" on public.access_requests
  for select to authenticated using (public.is_family_member(family_id));
create policy "Eligible voters read votes" on public.access_votes
  for select to authenticated using (
    public.can_read_access_votes(access_request_id)
  );

create policy "Members read media" on public.media
  for select to authenticated using (
    public.is_family_member(family_id)
    and (
      exists (select 1 from public.memberships m
        where m.family_id = public.media.family_id
          and m.user_id = (select auth.uid())
          and m.role <> 'viewer')
      or consent_status in ('granted', 'not_required')
    )
  );
create policy "Contributors add media" on public.media
  for insert to authenticated with check (
    exists (select 1 from public.memberships m
      where m.family_id = public.media.family_id and m.user_id = (select auth.uid())
        and m.role <> 'viewer')
    and consent_status = 'pending'
    and uploaded_by = (select auth.uid())
  );
create policy "Members read stories" on public.stories
  for select to authenticated using (public.is_family_member(family_id));
create policy "Contributors manage stories" on public.stories
  for all to authenticated using (
    exists (select 1 from public.memberships m where m.family_id = public.stories.family_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (public.is_family_member(family_id) and created_by = (select auth.uid()));
create policy "Members read traditions" on public.traditions
  for select to authenticated using (public.is_family_member(family_id));
create policy "Contributors manage traditions" on public.traditions
  for all to authenticated using (
    exists (select 1 from public.memberships m where m.family_id = public.traditions.family_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (public.is_family_member(family_id) and created_by = (select auth.uid()));
create policy "Members read events" on public.events
  for select to authenticated using (public.is_family_member(family_id));
create policy "Contributors manage events" on public.events
  for all to authenticated using (
    exists (select 1 from public.memberships m where m.family_id = public.events.family_id
      and m.user_id = (select auth.uid())
      and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (public.is_family_member(family_id) and created_by = (select auth.uid()));

create policy "Stewards read audit log" on public.audit_log
  for select to authenticated using (public.can_manage_family(family_id));
create policy "Members read consent records" on public.consent_records
  for select to authenticated using (public.is_family_member(family_id));
create policy "Members read own notifications" on public.notifications
  for select to authenticated using (recipient_id = (select auth.uid()));
create policy "Members update own notifications" on public.notifications
  for update to authenticated using (recipient_id = (select auth.uid()))
  with check (recipient_id = (select auth.uid()));

revoke all on function public.create_family(text) from public;
revoke all on function public.propose_viewer_access(uuid, text, text, text, text, text) from public;
revoke all on function public.cast_access_vote(uuid, public.vote_choice) from public;
revoke all on function public.expire_access_requests() from public;
revoke all on function public.touch_activity() from public;
revoke all on function public.claim_person(uuid) from public;
grant execute on function public.create_family(text) to authenticated;
grant execute on function public.propose_viewer_access(uuid, text, text, text, text, text) to authenticated;
grant execute on function public.cast_access_vote(uuid, public.vote_choice) to authenticated;
grant execute on function public.touch_activity() to authenticated;
grant execute on function public.claim_approved_viewer_access(uuid) to authenticated;
grant execute on function public.claim_person(uuid) to authenticated;
grant execute on function public.list_access_requests(uuid) to authenticated;
grant execute on function public.can_read_access_votes(uuid) to authenticated;
grant execute on function public.expire_access_requests() to service_role;

revoke all on public.access_votes from anon, authenticated;
grant select on public.access_votes to authenticated;
revoke insert, update, delete on public.access_votes from authenticated;
revoke update on public.profiles from authenticated;
grant update (birth_date, locale) on public.profiles to authenticated;
revoke update on public.persons from authenticated;

revoke all on function public.is_family_member(uuid) from public, anon;
revoke all on function public.can_manage_family(uuid) from public, anon;
revoke all on function public._is_eligible_voter(uuid, uuid) from public, anon, authenticated;
revoke all on function public.is_eligible_voter(uuid) from public, anon;
revoke all on function public.can_read_access_votes(uuid) from public, anon;
revoke all on function public.list_access_requests(uuid) from public, anon;
grant execute on function public.is_family_member(uuid) to authenticated;
grant execute on function public.can_manage_family(uuid) to authenticated;
grant execute on function public.is_eligible_voter(uuid) to authenticated;
grant execute on function public.can_read_access_votes(uuid) to authenticated;
grant execute on function public.list_access_requests(uuid) to authenticated;
revoke all on function public.claim_approved_viewer_access(uuid) from public, anon;
revoke all on public.access_requests from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit)
values ('lineage-media', 'lineage-media', false, 5368709120)
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit;

create policy "Family members read private media objects" on storage.objects
  for select to authenticated using (
    bucket_id = 'lineage-media'
    and exists (select 1 from public.memberships m
      where m.family_id = (storage.foldername(name))[1]::uuid
        and m.user_id = (select auth.uid())
        and (
          m.role <> 'viewer'
          or exists (select 1 from public.media media_record
            where media_record.family_id = m.family_id
              and media_record.object_key = name
              and media_record.consent_status in ('granted', 'not_required'))
        ))
  );

create policy "Contributors upload private media objects" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'lineage-media'
    and exists (select 1 from public.memberships m
      where m.family_id = (storage.foldername(name))[1]::uuid
        and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward', 'editor', 'contributor'))
  );

create policy "Contributors update private media objects" on storage.objects
  for update to authenticated using (
    bucket_id = 'lineage-media'
    and exists (select 1 from public.memberships m
      where m.family_id = (storage.foldername(name))[1]::uuid
        and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward', 'editor', 'contributor'))
  ) with check (
    bucket_id = 'lineage-media'
    and exists (select 1 from public.memberships m
      where m.family_id = (storage.foldername(name))[1]::uuid
        and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward', 'editor', 'contributor'))
  );

create policy "Owners delete private media objects" on storage.objects
  for delete to authenticated using (
    bucket_id = 'lineage-media'
    and exists (select 1 from public.memberships m
      where m.family_id = (storage.foldername(name))[1]::uuid
        and m.user_id = (select auth.uid())
        and m.role in ('owner', 'steward'))
  );
