-- Local-only, synthetic fixtures. One transaction per fresh database.
DO $$
BEGIN
  IF current_setting('eq.target', true) IS DISTINCT FROM 'local'
     OR inet_client_addr() IS NOT NULL THEN
    RAISE EXCEPTION 'Verified local socket required';
  END IF;
END $$;

INSERT INTO public.games(title, slug, description, category, href, sort_order, is_active, image_url)
SELECT title, slug, 'Practice with ' || title, 'Practice', '/games/' || slug, n, n < 6,
  :'assets' || '/game-covers/cover.png'
FROM (VALUES
  (1,'Number Balloons','number-balloons'),
  (2,'Hangman','hangman'),
  (3,'House Explorer','house-parts'),
  (4,'Sentence Scramble','sentence-scramble'),
  (5,'Who Is It?','who-is-it'),
  (6,'Inactive fixture','inactive')
) AS catalogue(n,title,slug);

INSERT INTO public.words(word,difficulty,definition,example,source) VALUES
  ('sun','easy','The star that warms Earth','The sun is bright.','manual'),
  ('bridge','medium','A crossing over a river','We crossed the bridge.','manual'),
  ('telescope','hard','An instrument for viewing distant objects','I saw the moon through a telescope.','ai');

INSERT INTO public.game_items(game_slug,name,room,sort_order,is_active,image_url)
SELECT 'house-parts',item,room,n,n<5, :'assets' || '/game-assets/' || n || '.png'
FROM (VALUES (1,'Bed','bedroom'),(2,'Bath','bathroom'),(3,'Sofa','living'),
             (4,'Oven','kitchen'),(5,'Hidden','kitchen')) AS fixtures(n,item,room);

INSERT INTO public.who_is_it_characters
(name,image_path,hair_color,eye_color,gender,has_glasses,has_hat,hair_type,hair_length,skin_tone,sort_order,is_active)
SELECT 'Player ' || n,n || '.png', (ARRAY['brown','blonde','black','red'])[(n-1)%4+1],
  (ARRAY['blue','green','brown'])[(n-1)%3+1],
  CASE WHEN n%2=0 THEN 'female' ELSE 'male' END,n%3=0,n%4=0,
  'straight','short','medium',n,n<=12
FROM generate_series(1,13) n;
