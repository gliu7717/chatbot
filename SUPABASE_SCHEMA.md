# Supabase Database Schema for MyChat

## Tables

### chat_sessions
```sql
create table chat_sessions (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table chat_sessions enable row level security;

-- Create policy to allow all operations (for development)
create policy "Allow all operations on chat_sessions" on chat_sessions
  for all using (true) with check (true);
```

### messages
```sql
create table messages (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references chat_sessions(id) on delete cascade not null,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table messages enable row level security;

-- Create policy to allow all operations (for development)
create policy "Allow all operations on messages" on messages
  for all using (true) with check (true);

-- Create index for better query performance
create index messages_session_id_idx on messages(session_id);
create index messages_created_at_idx on messages(created_at);
```

## Setup Instructions

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the above SQL commands to create the tables
4. The tables will be created with Row Level Security enabled
5. For production, customize the RLS policies based on your authentication needs
