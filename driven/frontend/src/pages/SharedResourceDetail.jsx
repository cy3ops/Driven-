import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { sharedResourceService } from '../services/services';
import toast from 'react-hot-toast';
import { formatFileSize, formatDate, downloadFile } from '../utils/helpers';
import { Download, Link2, ArrowRight } from 'lucide-react';
import Navigation from '../components/Navigation';

const SharedResourceDetail = () => {
  const { resourceId } = useParams();

  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadResource = async () => {
      try {
        const response = await sharedResourceService.getResourceDetails(resourceId);
        setResource(response);
      } catch (error) {
        toast.error('Unable to load resource');
      } finally {
        setLoading(false);
      }
    };

    loadResource();
  }, [resourceId]);

  const handleDownload = async () => {
    try {
      const blob = await sharedResourceService.downloadResource(resourceId);
      downloadFile(blob, resource.originalName);
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const handleCopyLink = async () => {
    try {
      const shareUrl = `${window.location.origin}/shared-resources/${resourceId}`;
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Direct link copied to clipboard');
    } catch (error) {
      toast.error('Unable to copy link');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <Navigation />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="card p-8 text-center text-gray-600">
            Loading resource...
          </div>
        </div>
      </div>
    );
  }

  if (!resource) {
    return (
      <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
        <Navigation />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="card p-8 text-center text-gray-600">
            Resource not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
      <Navigation />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-950 dark:text-slate-100">
              {resource.title}
            </h1>

            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {resource.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={handleDownload}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Download size={18} />
              Download
            </button>

            <button
              onClick={handleCopyLink}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Link2 size={18} />
              Copy Link
            </button>

            {resource.lecturer?._id && (
              <Link
                to={`/lecturer/${resource.lecturer._id}`}
                className="btn-secondary inline-flex items-center gap-2"
              >
                <ArrowRight size={18} />
                Lecturer Profile
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="card p-6">
            <div className="grid gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Course
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.courseCode || 'Not specified'}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Topic
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.category}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Faculty
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.faculty ||
                    resource.lecturer?.faculty ||
                    'Not specified'}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Programme
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.programme ||
                    resource.lecturer?.programme ||
                    'Not specified'}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Uploaded
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {formatDate(resource.createdAt)}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  File size
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {formatFileSize(resource.fileSize)}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Lecturer
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.lecturer?.firstName}{' '}
                  {resource.lecturer?.lastName}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Email
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.lecturer?.email}
                </p>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  Downloads
                </h2>

                <p className="mt-1 text-slate-900 dark:text-slate-100">
                  {resource.downloads || 0} downloads
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedResourceDetail;