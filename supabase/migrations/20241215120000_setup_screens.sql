-- Create screens table
create table if not exists public.screens (
  id bigint primary key generated always as identity,
  name text not null,
  screen_type text not null, -- 'large', 'medium', 'small'
  capacity integer not null,
  seat_map jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.screens enable row level security;

-- Policies
create policy "Enable read access for all users" on public.screens for select using (true);
create policy "Enable write access for admins" on public.screens for all using (true); -- 暫定: admin check needed ideally

-- Create ticket_prices table
create table if not exists public.ticket_prices (
  id bigint primary key generated always as identity,
  name text not null,
  price integer not null,
  type_code text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.ticket_prices enable row level security;

-- Policies
create policy "Enable read access for all users" on public.ticket_prices for select using (true);

-- Clean up existing data (optional, or use upsert)
truncate table public.screens restart identity;
truncate table public.ticket_prices restart identity;

-- Insert Ticket Prices
insert into public.ticket_prices (name, price, type_code) values
('一般', 1800, 'general'),
('大学生', 1600, 'university'),
('中学・高校生', 1400, 'student');


-- Seat Map Definitions (JSON)
-- Large: 200 seats. 4-12-4 cols. Rows A-J.
-- Medium: 120 seats. 2-8-2 cols. Rows A-J.
-- Small: 70 seats. 10 cols. Rows A-G.

-- Variables for JSON (Using DO block or just direct values)

-- Screen 1 (Large)
insert into public.screens (name, screen_type, capacity, seat_map) values
('SCREEN 1', 'large', 200, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  "columns": [
    {"type": "seat", "count": 4, "start": 1},
    {"type": "aisle"},
    {"type": "seat", "count": 12, "start": 5},
    {"type": "aisle"},
    {"type": "seat", "count": 4, "start": 17}
  ]
}'),
('SCREEN 2', 'large', 200, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  "columns": [
    {"type": "seat", "count": 4, "start": 1},
    {"type": "aisle"},
    {"type": "seat", "count": 12, "start": 5},
    {"type": "aisle"},
    {"type": "seat", "count": 4, "start": 17}
  ]
}'),
('SCREEN 3', 'large', 200, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  "columns": [
    {"type": "seat", "count": 4, "start": 1},
    {"type": "aisle"},
    {"type": "seat", "count": 12, "start": 5},
    {"type": "aisle"},
    {"type": "seat", "count": 4, "start": 17}
  ]
}');

-- Screen 4, 5 (Medium)
insert into public.screens (name, screen_type, capacity, seat_map) values
('SCREEN 4', 'medium', 120, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  "columns": [
    {"type": "seat", "count": 2, "start": 1},
    {"type": "aisle"},
    {"type": "seat", "count": 8, "start": 3},
    {"type": "aisle"},
    {"type": "seat", "count": 2, "start": 11}
  ]
}'),
('SCREEN 5', 'medium', 120, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
  "columns": [
    {"type": "seat", "count": 2, "start": 1},
    {"type": "aisle"},
    {"type": "seat", "count": 8, "start": 3},
    {"type": "aisle"},
    {"type": "seat", "count": 2, "start": 11}
  ]
}');

-- Screen 6, 7, 8 (Small)
insert into public.screens (name, screen_type, capacity, seat_map) values
('SCREEN 6', 'small', 70, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G"],
  "columns": [
    {"type": "seat", "count": 10, "start": 1}
  ]
}'),
('SCREEN 7', 'small', 70, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G"],
  "columns": [
    {"type": "seat", "count": 10, "start": 1}
  ]
}'),
('SCREEN 8', 'small', 70, '{
  "rows": ["A", "B", "C", "D", "E", "F", "G"],
  "columns": [
    {"type": "seat", "count": 10, "start": 1}
  ]
}');
