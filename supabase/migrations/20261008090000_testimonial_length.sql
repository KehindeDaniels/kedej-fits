-- Testimonials no longer have a visible length limit. The 10,000-character
-- ceiling only stops abuse (it matches MAX_STORY in src/lib/stories/submission.ts).
alter table public.client_stories drop constraint if exists client_stories_story_check;
alter table public.client_stories
  add constraint client_stories_story_check check (char_length(story) between 1 and 10000);
