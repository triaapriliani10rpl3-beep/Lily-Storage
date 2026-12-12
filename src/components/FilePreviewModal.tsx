import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, FileText, Info, Sparkles, X } from 'lucide-react';
import { FileItem } from '../types/storage';
import { formatBytes, formatDateTime } from '../utils/formatters';

interface FilePreviewModalProps {
  file: FileItem | null;
  onClose: () => void;
  onDownload: (file: FileItem) => void;
}

export function FilePreviewModal({ file, onClose, onDownload }: FilePreviewModalProps) {
  const [textContent, setTextContent] = useState<string>('');
  const [loadingText, setLoadingText] = useState(false);

  useEffect(() => {
    setTextContent('');
    if (!file || file.extension !== 'txt' || !file.downloadURL) return;
    let active = true;
    setLoadingText(true);
    fetch(file.downloadURL)
      .then((res) => res.text())
      .then((txt) => {
        if (active) setTextContent(txt.slice(0, 8000));
      })
      .catch(() => {
        if (active) setTextContent('Tidak dapat memuat pratinjau teks secara langsung (CORS / URL). Silakan unduh file.');
      })
      .finally(() => {
        if (active) setLoadingText(false);
      });
    return () => {
      active = false;
    };
  }, [file]);

  const isImage = file ? ['jpg', 'jpeg', 'png'].includes(file.extension.toLowerCase()) : false;
  const isPdf = file ? file.extension.toLowerCase() === 'pdf' : false;
  const isTxt = file ? file.extension.toLowerCase() === 'txt' : false;

  return (
    <AnimatePresence>
      {file && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#180A15]/75 backdrop-blur-md p-4"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="holo-modal w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl overflow-hidden text-[#FFFDFD]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#F9A8D4]/20 px-6 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#F9B4D8]/30 to-[#F472B6]/30 border border-[#F9A8D4]/35">
                  <Sparkles className="h-4 w-4 text-[#F9B4D8]" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif text-lg font-semibold text-white truncate">{file.name}</h3>
                  <p className="text-xs text-[#FBCFE8]/75 mt-0.5 tabular-nums">
                    {file.bucketName} / {file.folderName} · {formatBytes(file.sizeBytes, 1)} ·{' '}
                    {formatDateTime(file.createdAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {file.downloadURL && (
                  <button
                    type="button"
                    onClick={() => onDownload(file)}
                    className="btn-holo-cute inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-holo-glass rounded-full p-2"
                  aria-label="Tutup preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Preview Body */}
            <div className="flex-1 overflow-y-auto p-6 bg-[#190D18]/55">
              {file.isDemo && !file.downloadURL ? (
                <div className="holo-card rounded-2xl p-6 text-center">
                  <Info className="mx-auto h-8 w-8 text-[#F9B4D8]" />
                  <h4 className="mt-3 font-serif text-base font-semibold text-white">
                    Metadata Data Demo
                  </h4>
                  <p className="mt-1.5 text-sm text-[#FCE4EC]/80 max-w-md mx-auto leading-relaxed">
                    Berkas <strong className="text-white">{file.name}</strong> adalah entri contoh metadata (belum diunggah sebagai
                    objek fisik ke Firebase Storage). Unggah file baru untuk mencoba preview dan unduhan cloud yang sesungguhnya.
                  </p>
                </div>
              ) : isImage && file.downloadURL ? (
                <div className="flex items-center justify-center">
                  <img
                    src={file.downloadURL}
                    alt={file.name}
                    referrerPolicy="no-referrer"
                    className="max-h-[60vh] rounded-2xl border border-[#F9A8D4]/30 object-contain bg-[#190E24]"
                  />
                </div>
              ) : isPdf && file.downloadURL ? (
                <iframe
                  src={file.downloadURL}
                  title={file.name}
                  className="w-full h-[60vh] rounded-2xl border border-[#F9A8D4]/30 bg-white"
                />
              ) : isTxt && file.downloadURL ? (
                <div className="holo-card rounded-2xl p-5 font-mono text-xs text-[#FCE4EC] whitespace-pre-wrap leading-relaxed">
                  {loadingText ? 'Memuat isi berkas...' : textContent}
                </div>
              ) : (
                <div className="holo-card rounded-2xl p-8 text-center">
                  <FileText className="mx-auto h-10 w-10 text-[#F472B6]" />
                  <h4 className="mt-3 font-serif text-base font-semibold text-white">
                    Pratinjau Dokumen {file.extension.toUpperCase()}
                  </h4>
                  <p className="mt-1.5 text-xs text-[#FCE4EC]/75">
                    Format dokumen ini tersimpan di Firebase Storage. Klik tombol Unduh di kanan atas untuk membuka berkas secara lokal.
                  </p>
                </div>
              )}

              {/* Metadata Summary */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 holo-card rounded-2xl p-4 text-xs">
                <div>
                  <span className="text-[#FBCFE8]/65">Uploader</span>
                  <p className="mt-0.5 font-medium text-white truncate">{file.uploaderName}</p>
                </div>
                <div>
                  <span className="text-[#FBCFE8]/65">Tipe &amp; Format</span>
                  <p className="mt-0.5 font-medium text-white truncate">
                    .{file.extension.toUpperCase()} ({file.mimeType})
                  </p>
                </div>
                <div>
                  <span className="text-[#FBCFE8]/65">Status Penyimpanan</span>
                  <p className="mt-0.5 font-medium text-[#F9B4D8]">
                    {file.downloadURL ? 'Tersimpan di Firebase Storage' : 'Data Demo (Metadata)'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
