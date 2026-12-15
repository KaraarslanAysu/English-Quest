DO $$
BEGIN
  ASSERT (SELECT count(*)=5 AND bool_and(is_active) FROM public.games);
  ASSERT (SELECT count(*)=4 AND count(DISTINCT room)=4 AND bool_and(is_active) FROM public.game_items);
  ASSERT (SELECT count(*)=12 AND bool_and(is_active) FROM public.who_is_it_characters);
  ASSERT (SELECT count(DISTINCT difficulty)=3 FROM public.words);
  BEGIN
    PERFORM 1 FROM public.player_word_history;
    RAISE EXCEPTION 'History readable';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    UPDATE public.games SET title='denied';
    RAISE EXCEPTION 'Write allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    INSERT INTO public.games(title,description,category,href,slug)
    VALUES('probe','probe','probe','/probe','probe');
    RAISE EXCEPTION 'Insert allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    DELETE FROM public.game_items WHERE false;
    RAISE EXCEPTION 'Delete allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
