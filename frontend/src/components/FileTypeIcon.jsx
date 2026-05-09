import React from 'react';
import {
  Archive,
  File,
  FileAudio,
  FileImage,
  FileSpreadsheet,
  FileText,
  FileVideo,
} from 'lucide-react';

export const getFileKind = (file = {}) => {
  const value = [
    file.mimeType,
    file.fileType,
    file.originalName,
    file.name,
    typeof file === 'string' ? file : '',
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (value.includes('word') || value.match(/\.(doc|docx)\b/) || value.includes('msword')) {
    return 'word';
  }
  if (value.includes('excel') || value.includes('spreadsheet') || value.match(/\.(xls|xlsx|csv)\b/)) {
    return 'excel';
  }
  if (value.includes('pdf') || value.match(/\.pdf\b/)) return 'pdf';
  if (value.includes('image/') || value.match(/\.(png|jpe?g|gif|webp|svg)\b/)) return 'image';
  if (value.includes('video/') || value.match(/\.(mp4|mov|avi|mkv|webm)\b/)) return 'video';
  if (value.includes('audio/') || value.match(/\.(mp3|wav|m4a|ogg)\b/)) return 'audio';
  if (value.includes('zip') || value.includes('archive') || value.match(/\.(zip|rar|7z|tar|gz)\b/)) {
    return 'archive';
  }

  return 'file';
};

const iconConfig = {
  word: { Icon: FileText, label: 'Word', className: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
  excel: { Icon: FileSpreadsheet, label: 'Excel', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300' },
  pdf: { Icon: FileText, label: 'PDF', className: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300' },
  image: { Icon: FileImage, label: 'Image', className: 'bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300' },
  video: { Icon: FileVideo, label: 'Video', className: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  audio: { Icon: FileAudio, label: 'Audio', className: 'bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300' },
  archive: { Icon: Archive, label: 'Archive', className: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' },
  file: { Icon: File, label: 'File', className: 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300' },
};

const FileTypeIcon = ({ file, showLabel = true, size = 'md' }) => {
  const kind = getFileKind(file);
  const { Icon, label, className } = iconConfig[kind];
  const iconSize = size === 'sm' ? 16 : 20;

  return (
    <span className={`inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold ${className}`}>
      <Icon size={iconSize} />
      {showLabel && <span>{label}</span>}
    </span>
  );
};

export default FileTypeIcon;
