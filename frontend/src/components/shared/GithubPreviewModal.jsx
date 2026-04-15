import { X, Star, Calendar, Code2, FileText, AlertCircle, Loader2 } from 'lucide-react';

export default function GithubPreviewModal({ data, loading, error, onClose }) {
  if (!data && !loading && !error) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-bgPrimary/80 backdrop-blur-sm animate-in fade-in duration-300" 
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative bg-bgCard border border-borderColor w-full max-w-[600px] h-[90vh] md:h-auto md:max-h-[80vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-borderColor bg-bgSurface/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-accentPurple/10 rounded-lg">
              <Code2 className="text-accentPurple" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-heading leading-tight">{loading ? 'Fetching Repository...' : (data?.name || 'GitHub Preview')}</h2>
              {data?.language && (
                <span className="text-xs bg-bgSurface border border-borderColor text-textSecondary px-2 py-0.5 rounded-full mt-1 inline-block">
                  {data.language}
                </span>
              )}
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-bgSurface rounded-full text-textMuted hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-accentPurple" size={40} />
              <p className="text-textSecondary animate-pulse">Scanning repository metadata...</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
              <div className="p-4 bg-accentRed/10 rounded-full">
                <AlertCircle className="text-accentRed" size={40} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white mb-1">Preview Failed</h3>
                <p className="text-textSecondary max-w-sm">
                  {error || "Could not load repository information. It might be private or deleted."}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="card bg-bgSurface/30 flex items-center gap-3 p-4">
                   <Star className="text-accentAmber" size={20} />
                   <div>
                      <p className="text-xs text-textMuted uppercase tracking-wider font-bold">Stars</p>
                      <p className="text-lg font-heading">{data.stars || 0}</p>
                   </div>
                </div>
                <div className="card bg-bgSurface/30 flex items-center gap-3 p-4">
                   <Calendar className="text-accentBlue" size={20} />
                   <div>
                      <p className="text-xs text-textMuted uppercase tracking-wider font-bold">Last Updated</p>
                      <p className="text-lg font-heading">
                        {new Date(data.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                   </div>
                </div>
              </div>

              {/* Description */}
              {data.description && (
                <div>
                  <h3 className="text-sm font-bold text-textSecondary uppercase tracking-widest mb-3 flex items-center gap-2">
                    <FileText size={16} className="text-accentPurple"/> About Repository
                  </h3>
                  <p className="text-textPrimary leading-relaxed bg-bgSurface/20 p-4 rounded-xl border border-borderColor/50">
                    {data.description}
                  </p>
                </div>
              )}

              {/* README Preview */}
              <div>
                <h3 className="text-sm font-bold text-textSecondary uppercase tracking-widest mb-3 flex items-center gap-2">
                   <Code2 size={16} className="text-accentTeal"/> README.md Preview (First 500 chars)
                </h3>
                <div className="relative group">
                   <pre className="text-xs font-mono text-textPrimary leading-relaxed bg-black/40 p-5 rounded-xl border border-borderColor/50 overflow-x-auto whitespace-pre-wrap max-h-[300px] custom-scrollbar">
                     {data.readme_preview}
                   </pre>
                   <div className="absolute inset-0 pointer-events-none rounded-xl border border-transparent group-hover:border-accentTeal/20 transition-colors" />
                </div>
                <p className="text-[10px] text-textMuted mt-3 italic">
                  * Full source code and private details remain protected and hidden from the browser.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-borderColor bg-bgSurface/30 flex justify-end">
          <button 
            onClick={onClose}
            className="btn bg-bgSurface hover:bg-bgCard text-white border-borderColor px-6"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
