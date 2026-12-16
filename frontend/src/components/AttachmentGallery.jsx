import { useEffect, useState } from 'react';
import { FileText, ExternalLink, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function AttachmentGallery({ complaintId, attachments = [] }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!complaintId || !attachments.length) {
      setItems([]);
      return undefined;
    }

    let active = true;
    const createdUrls = [];

    const loadAttachments = async () => {
      setLoading(true);
      const loaded = await Promise.all(
        attachments.map(async (filePath) => {
          const fileName = filePath.split('/').pop();
          const isPdf = fileName.toLowerCase().endsWith('.pdf');
          try {
            const response = await api.get(
              `/complaints/${complaintId}/attachments/${encodeURIComponent(fileName)}`,
              { responseType: 'blob' }
            );
            const blobUrl = URL.createObjectURL(response.data);
            createdUrls.push(blobUrl);
            return { filePath, fileName, isPdf, blobUrl, error: false };
          } catch {
            return { filePath, fileName, isPdf, blobUrl: null, error: true };
          }
        })
      );

      if (active) {
        setItems(loaded);
        setLoading(false);
      } else {
        createdUrls.forEach((url) => URL.revokeObjectURL(url));
      }
    };

    loadAttachments();

    return () => {
      active = false;
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [complaintId, attachments]);

  if (!attachments.length) {
    return <p className="text-sm text-slate-500">No attachments uploaded.</p>;
  }

  if (loading && items.length === 0) {
    return <p className="text-sm text-slate-500">Loading attachments...</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item, idx) =>
        item.error || !item.blobUrl ? (
          <div
            key={`${item.filePath}-${idx}`}
            className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500"
          >
            <AlertCircle className="mb-1.5 h-6 w-6 text-rose-500" />
            <span className="w-full truncate font-medium text-slate-700">
              {item.fileName}
            </span>
            <span className="mt-0.5 text-rose-600">Unable to load preview</span>
          </div>
        ) : (
          <a
            key={`${item.filePath}-${idx}`}
            href={item.blobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50 transition hover:border-indigo-300 hover:shadow-sm"
          >
            {item.isPdf ? (
              <div className="flex h-28 items-center justify-center bg-rose-50 text-rose-600">
                <FileText className="h-10 w-10" />
              </div>
            ) : (
              <img
                src={item.blobUrl}
                alt={item.fileName}
                className="h-28 w-full object-cover transition-transform group-hover:scale-105"
              />
            )}
            <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 text-xs text-slate-600">
              <span className="truncate">{item.fileName}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-indigo-600" />
            </div>
          </a>
        )
      )}
    </div>
  );
}
