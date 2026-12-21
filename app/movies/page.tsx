import { redirect } from 'next/navigation';

export default function MoviesIndexPage() {
  redirect('/movies/trending');
}
