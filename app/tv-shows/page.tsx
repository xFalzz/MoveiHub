import { redirect } from 'next/navigation';

export default function TvShowsIndexPage() {
  redirect('/tv-shows/trending');
}
