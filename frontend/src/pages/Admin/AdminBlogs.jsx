import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Edit3, Eye, Image as ImageIcon, Plus, Search, Star, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { StatusBadge } from '../../components/admin/StatusBadge';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import {
  deleteAdminBlog,
  fetchAdminBlogCategories,
  fetchAdminBlogs,
} from '../../services/adminService';
import { resolveBlogMediaUrl } from '../../services/blogService';

const STATUS_OPTIONS = ['All Statuses', 'Published', 'Draft', 'Scheduled'];

export function AdminBlogs() {
  const navigate = useNavigate();
  const { siteSettings } = useAppContext();
  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const loadCategories = useCallback(async () => {
    try {
      const res = await fetchAdminBlogCategories();
      setCategories(res.data?.categories || []);
    } catch {
      setCategories([]);
    }
  }, []);

  const loadBlogs = useCallback(async (searchValue, statusValue, categoryValue, pageValue = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminBlogs({
        page: pageValue,
        limit: 15,
        search: searchValue || undefined,
        status: statusValue === 'All Statuses' ? 'All' : statusValue,
        categoryId: categoryValue === 'All' ? 'All' : categoryValue,
      });
      setBlogs(res.data?.blogs || []);
      setPagination(res.data?.pagination || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBlogs(search, statusFilter, categoryFilter, 1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, statusFilter, categoryFilter, loadBlogs]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await deleteAdminBlog(deleteTarget.id);
      const deletedTitle = deleteTarget.title;
      setDeleteTarget(null);
      await loadBlogs(search, statusFilter, categoryFilter, pagination.page);
      showToast(`Blog "${deletedTitle}" deleted.`);
    } catch (err) {
      setError(err.message);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout
      title="Blogs"
      subtitle={`Create, publish, and manage SEO blog articles for ${brandName}`}
      actions={
        <Button
          variant="primary"
          size="md"
          icon={<Plus size={16} />}
          onClick={() => navigate(ROUTES.ADMIN_BLOG_NEW)}
          className="!rounded-xl !font-semibold"
        >
          Add Blog
        </Button>
      }
    >
      <div className="space-y-4">
        {/* Search & Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blogs by title, slug, content..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2 pl-10 pr-3.5 text-sm font-normal text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 rounded-xl bg-[#F5F5F5] p-1">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setStatusFilter(opt)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    statusFilter === opt
                      ? 'bg-[#111111] text-white'
                      : 'text-gray-600 hover:text-[#111111]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by blog category"
              className="rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <Button
              variant="primary"
              size="sm"
              icon={<Plus size={14} />}
              onClick={() => navigate(ROUTES.ADMIN_BLOG_NEW)}
              className="!rounded-xl sm:hidden"
            >
              Add Blog
            </Button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {feedback && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            {feedback}
          </div>
        )}

        {/* Blogs Table */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
          {loading ? (
            <div className="p-8">
              <Loader label="Loading blogs..." />
            </div>
          ) : blogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2.5 p-10 text-center text-sm font-normal text-gray-500">
              <BookOpen className="h-7 w-7 text-gray-300" />
              <p>No blogs matched your search or filter.</p>
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => navigate(ROUTES.ADMIN_BLOG_NEW)}
                className="!rounded-xl"
              >
                Create First Blog
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-[#F5F5F5]/70 text-xs font-medium uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Blog</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Published</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {blogs.map((blog) => {
                    const thumb = resolveBlogMediaUrl(blog.featuredImage || blog.bannerImage);
                    const badgeStatus =
                      blog.status === 'Published' && blog.isScheduled ? 'scheduled' : blog.status;
                    return (
                      <tr key={blog.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={blog.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <ImageIcon className="h-4 w-4 text-gray-400" />
                              )}
                            </div>
                            <div className="min-w-0 max-w-md">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate font-semibold text-[#111111]">
                                  {blog.title}
                                </p>
                                {blog.isFeatured && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                                    <Star size={10} fill="#FFB900" color="#FFB900" /> Featured
                                  </span>
                                )}
                              </div>
                              {blog.shortDescription && (
                                <p className="mt-0.5 line-clamp-1 text-xs font-normal text-gray-500">
                                  {blog.shortDescription}
                                </p>
                              )}
                              <p className="mt-0.5 font-mono text-[11px] text-gray-400">
                                /blog/{blog.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-gray-700">
                          {blog.category?.name || 'Uncategorized'}
                        </td>
                        <td className="px-4 py-3.5">
                          <StatusBadge status={badgeStatus} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                          <p className="font-medium text-[#111111]">
                            {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </p>
                          <p className="text-[11px] text-gray-500">{blog.readingTime}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/blog/${blog.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Preview Blog"
                              aria-label={`Preview ${blog.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white text-[#111111] transition-colors hover:bg-gray-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => navigate(`/admin/blogs/${blog.id}/edit`)}
                              title="Edit Blog"
                              aria-label={`Edit ${blog.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-800 transition-colors hover:bg-amber-100"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(blog)}
                              title="Delete Blog"
                              aria-label={`Delete ${blog.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-700 transition-colors hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 text-xs text-gray-600">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} blogs)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() =>
                    loadBlogs(search, statusFilter, categoryFilter, pagination.page - 1)
                  }
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    loadBlogs(search, statusFilter, categoryFilter, pagination.page + 1)
                  }
                  className="rounded-lg border border-gray-200 px-3 py-1 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AdminModal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.title}"?`}
        subtitle="Are you sure you want to permanently delete this blog post?"
        maxWidth="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            disabled={deleting}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            variant="secondary"
            className="!rounded-xl !bg-red-600 !font-medium !text-white hover:!bg-red-700"
            onClick={handleConfirmDelete}
            disabled={deleting}
          >
            {deleting ? 'Deleting...' : 'Yes, Delete'}
          </Button>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
