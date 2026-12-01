import { Suspense } from 'react';
import { getAdminModerationPosts } from '@/features/admin/operations-queries';
import { moderatePostAction } from '@/features/admin/operations-actions';

interface AdminModerationPageProps {
  params: Promise<{ locale: string }>;
}

async function AdminModerationContent({
  params,
}: AdminModerationPageProps) {
  const { locale } = await params;
  const posts = await getAdminModerationPosts(locale);

  const pendingCount = posts.filter(
    (p) => p.status === 'PENDING' || !p.isPublished
  ).length;

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-800 bg-neutral-900/70 p-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Modération des contenus</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Validez, masquez ou rejetez les publications communautaires.
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-400">À traiter</p>
          <p className="text-xl font-bold text-amber-400">{pendingCount}</p>
        </div>
      </header>

      <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6">
        {posts.length === 0 ? (
          <p className="text-sm text-neutral-400">Aucune publication à modérer.</p>
        ) : (
          <div className="divide-y divide-neutral-800">
            {posts.map((post) => (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-4 py-4 lg:flex-row lg:items-center"
              >
                <div className="max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{post.title}</span>
                    <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                      {post.status}
                    </span>
                  </div>
                  {post.excerpt ? (
                    <p className="mt-1 text-xs text-neutral-300">{post.excerpt}</p>
                  ) : null}
                  <p className="mt-1 text-xs text-neutral-500">
                    Par {post.authorLabel} · {post.createdAt.toLocaleDateString(locale)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {(['APPROVED', 'HIDDEN', 'REJECTED'] as const).map((nextStatus) => (
                    <form key={nextStatus} action={moderatePostAction}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="postId" value={post.id} />
                      <input type="hidden" name="status" value={nextStatus} />
                      <button
                        type="submit"
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          nextStatus === 'APPROVED'
                            ? 'bg-emerald-950 text-emerald-300 hover:bg-emerald-900'
                            : nextStatus === 'HIDDEN'
                              ? 'bg-neutral-800 text-neutral-200 hover:bg-neutral-700'
                              : 'bg-red-950/60 text-red-200 hover:bg-red-900/60'
                        }`}
                      >
                        {nextStatus === 'APPROVED'
                          ? 'Approuver'
                          : nextStatus === 'HIDDEN'
                            ? 'Masquer'
                            : 'Rejeter'}
                      </button>
                    </form>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminModerationPage({
  params,
}: AdminModerationPageProps) {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-6 text-sm text-neutral-400">
          Chargement de la modération...
        </div>
      }
    >
      <AdminModerationContent params={params} />
    </Suspense>
  );
}