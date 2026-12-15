-- Prerequisites only. The existing catalogue migration owns the three facets.
CREATE TABLE public.games (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  icon text DEFAULT '🎮',
  color text DEFAULT '#F0EDFA',
  href text NOT NULL,
  slug text NOT NULL UNIQUE,
  coming_soon boolean DEFAULT false,
  is_active boolean DEFAULT true,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  image_url text
);
CREATE TABLE public.game_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_slug text NOT NULL,
  name text NOT NULL,
  image_url text,
  room text NOT NULL,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
CREATE TABLE public.words (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  word text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty = ANY (ARRAY['easy'::text,'medium'::text,'hard'::text])),
  category text,
  definition text NOT NULL,
  pronunciation text,
  example text NOT NULL,
  source text NOT NULL DEFAULT 'manual' CHECK (source = ANY (ARRAY['manual'::text,'ai'::text])),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.who_is_it_characters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  image_path text NOT NULL,
  hair_color text NOT NULL,
  eye_color text NOT NULL,
  has_glasses boolean NOT NULL DEFAULT false,
  has_hat boolean NOT NULL DEFAULT false,
  gender text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  hair_type varchar(20),
  has_beard boolean DEFAULT false,
  has_mustache boolean DEFAULT false,
  skin_tone varchar(20),
  hair_length varchar(20)
);
CREATE TABLE public.player_word_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  player_id uuid NOT NULL,
  word_id bigint NOT NULL REFERENCES public.words(id) ON DELETE CASCADE,
  seen_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (player_id, word_id)
);
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.words ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.who_is_it_characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_word_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active games" ON public.games
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Anyone can view active game items" ON public.game_items
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Anyone can read words" ON public.words
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public can read active characters" ON public.who_is_it_characters
  FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Public can view Who Is It images" ON storage.objects
  FOR SELECT TO PUBLIC USING (bucket_id = 'who-is-it');

-- Reproduce the observed ACL inside the bootstrap transaction before hardening.
GRANT SELECT, UPDATE, USAGE ON SEQUENCE public.words_id_seq,
  public.player_word_history_id_seq TO anon, authenticated;
