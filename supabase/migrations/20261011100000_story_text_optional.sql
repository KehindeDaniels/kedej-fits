-- A testimonial's written words are now optional (photos and video can speak
-- for themselves). Only the upper bound still applies.
alter table public.client_stories drop constraint if exists client_stories_story_check;
alter table public.client_stories
  add constraint client_stories_story_check check (char_length(story) between 0 and 10000);
