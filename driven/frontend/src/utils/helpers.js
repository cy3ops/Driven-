export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const downloadFile = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  const isMobileSafari = /iP(ad|hone|od).+Version\/[\d.]+.*Safari/i.test(navigator.userAgent);

  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.parentNode.removeChild(link);

  if (isMobileSafari) {
    window.setTimeout(() => {
      window.open(url, '_blank', 'noopener,noreferrer') || window.location.assign(url);
    }, 100);
  }

  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
};

export const viewFile = (blob) => {
  const url = window.URL.createObjectURL(blob);
  const opened = window.open(url, '_blank', 'noopener,noreferrer');

  if (!opened) {
    window.location.href = url;
    return;
  }

  window.setTimeout(() => window.URL.revokeObjectURL(url), 60000);
};

export const getFileIcon = (fileType) => {
  const type = fileType?.toLowerCase() || '';
  if (type.match(/pdf/)) return '📄';
  if (type.match(/image/)) return '🖼️';
  if (type.match(/video/)) return '🎥';
  if (type.match(/audio/)) return '🎵';
  if (type.match(/zip|rar|archive/)) return '📦';
  if (type.match(/word|doc/)) return '📝';
  if (type.match(/excel|xls|csv/)) return '📊';
  return '📁';
};
