begin;

-- Product videos use the existing private draft and public published buckets.
-- Existing admin-only Storage policies and bucket public/private settings stay unchanged.
do $$
begin
  if (select count(*) from storage.buckets where id in ('catalog-drafts', 'catalog-public')) <> 2 then
    raise exception 'Expected the catalog-drafts and catalog-public Storage buckets';
  end if;
end;
$$;

update storage.buckets b
set file_size_limit = 52428800,
    allowed_mime_types = array(
      select distinct mime
      from unnest(coalesce(b.allowed_mime_types, array[]::text[]) || array['video/mp4']::text[]) as allowed(mime)
      order by mime
    )
where b.id in ('catalog-drafts', 'catalog-public');

commit;
