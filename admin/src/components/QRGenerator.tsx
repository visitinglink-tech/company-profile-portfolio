import { useState, useRef } from 'react';
import { QrCode, Download, Upload, Link as LinkIcon, Trash2, Plus, Copy, Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { PUBLIC_BOOK_SITE_URL } from '../lib/site';

export default function QRGenerator() {
  const [url, setUrl] = useState(`${PUBLIC_BOOK_SITE_URL}/`);
  const [logoUrl, setLogoUrl] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>('');
  const [logoMode, setLogoMode] = useState<'url' | 'file'>('url');
  const [isCopied, setIsCopied] = useState(false);
  const qrCodeRef = useRef<HTMLDivElement>(null);

  const handleLogoFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownloadQR = () => {
    if (!qrCodeRef.current) return;
    const svg = qrCodeRef.current.querySelector('svg');
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const qrImg = new Image();
    qrImg.onload = () => {
      canvas.width = svg.clientWidth * 2;
      canvas.height = svg.clientHeight * 2;
      if (!ctx) return;

      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(qrImg, 0, 0, canvas.width, canvas.height);

      const activeLogoSrc = logoMode === 'file' ? logoPreviewUrl : logoUrl;

      if (activeLogoSrc && activeLogoSrc.trim()) {
        const logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        logoImg.onload = () => {
          const logoSize = 60 * 2; // match the 60px CSS size, scaled 2x
          const padding = 4 * 2;  // match the 4px CSS padding, scaled 2x
          const bgSize = logoSize + padding * 2;
          const x = (canvas.width - bgSize) / 2;
          const y = (canvas.height - bgSize) / 2;
          const radius = 12 * 2; // match the 12px border-radius, scaled 2x

          // Draw white rounded background
          ctx.fillStyle = 'white';
          ctx.beginPath();
          ctx.moveTo(x + radius, y);
          ctx.lineTo(x + bgSize - radius, y);
          ctx.quadraticCurveTo(x + bgSize, y, x + bgSize, y + radius);
          ctx.lineTo(x + bgSize, y + bgSize - radius);
          ctx.quadraticCurveTo(x + bgSize, y + bgSize, x + bgSize - radius, y + bgSize);
          ctx.lineTo(x + radius, y + bgSize);
          ctx.quadraticCurveTo(x, y + bgSize, x, y + bgSize - radius);
          ctx.lineTo(x, y + radius);
          ctx.quadraticCurveTo(x, y, x + radius, y);
          ctx.closePath();
          ctx.fill();

          // Draw logo image inside the background
          ctx.drawImage(logoImg, x + padding, y + padding, logoSize, logoSize);

          // Trigger download
          const pngFile = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.download = `qr-code-${Date.now()}.png`;
          downloadLink.href = pngFile;
          downloadLink.click();
        };
        logoImg.onerror = () => {
          // If logo fails to load, download without it
          const pngFile = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.download = `qr-code-${Date.now()}.png`;
          downloadLink.href = pngFile;
          downloadLink.click();
        };
        logoImg.src = activeLogoSrc;
      } else {
        const pngFile = canvas.toDataURL('image/png');
        const downloadLink = document.createElement('a');
        downloadLink.download = `qr-code-${Date.now()}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    qrImg.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  const handleCopyUrl = () => {
    if (!url) return;
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <QrCode className="w-6 h-6 text-white" />
          </div>
          QR Code Generator
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Generate custom QR codes with your own logo and styling.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Controls */}
        <div className="space-y-6">
          {/* URL Input Section */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700">
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-4">
              Target URL
            </label>
            <div className="relative">
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={`${PUBLIC_BOOK_SITE_URL}/your-book-slug`}
                className="w-full pl-4 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
              />
              <button
                onClick={handleCopyUrl}
                disabled={!url}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${
                  isCopied 
                    ? 'bg-green-500 text-white' 
                    : 'text-gray-400 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-600'
                }`}
              >
                {isCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>
            {url && (
              <p className="mt-2 text-[10px] text-gray-500 truncate px-2">
                QR will point to: {url}
              </p>
            )}
          </div>

          {/* Logo Section */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 space-y-6">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                Custom Logo
              </label>
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => setLogoMode('file')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    logoMode === 'file'
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  File
                </button>
                <button
                  type="button"
                  onClick={() => setLogoMode('url')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    logoMode === 'url'
                      ? 'bg-white dark:bg-gray-600 text-blue-600 dark:text-blue-400 shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  URL
                </button>
              </div>
            </div>

            {logoMode === 'file' ? (
              <div>
                {!logoPreviewUrl ? (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileSelect}
                      className="hidden"
                      id="gen-logo-upload"
                    />
                    <label
                      htmlFor="gen-logo-upload"
                      className="flex flex-col items-center justify-center gap-3 w-full px-4 py-10 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-all"
                    >
                      <div className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-sm">
                        <Upload className="w-6 h-6 text-blue-500" />
                      </div>
                      <span className="font-medium">Upload Logo File</span>
                      <span className="text-xs opacity-60 text-center">Transparent PNG or JPG (Max 5MB)</span>
                    </label>
                  </div>
                ) : (
                  <div className="bg-white dark:bg-gray-800 border-2 border-yellow-400 rounded-2xl p-4 flex items-center gap-4">
                    <div className="w-20 h-20 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center border border-gray-200 dark:border-gray-700">
                      <img src={logoPreviewUrl} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">Logo Ready</p>
                      <p className="text-xs text-gray-500 truncate">Device local preview</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLogoFile(null);
                        setLogoPreviewUrl('');
                      }}
                      className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-gray-200 dark:border-gray-700"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                {!logoUrl ? (
                  <button
                    onClick={() => setLogoUrl(' ')}
                    className="flex flex-col items-center justify-center gap-3 w-full px-4 py-10 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-all"
                  >
                    <div className="p-3 bg-white dark:bg-gray-800 rounded-full shadow-sm">
                      <Plus className="w-6 h-6 text-blue-500" />
                    </div>
                    <span className="font-medium">Link Logo URL</span>
                  </button>
                ) : (
                  <div className="bg-white dark:bg-gray-800 border-2 border-yellow-400 rounded-2xl p-4 space-y-4">
                    <div className="flex items-center gap-4">
                       <div className="w-20 h-20 shrink-0 bg-gray-100 dark:bg-gray-900 rounded-xl overflow-hidden flex items-center justify-center border border-gray-200 dark:border-gray-700">
                        {logoUrl.trim() ? (
                          <img 
                            src={logoUrl} 
                            alt="Logo" 
                            className="max-w-full max-h-full object-contain"
                            onError={(e) => (e.currentTarget.src = 'https://via.placeholder.com/80?text=Error')}
                          />
                        ) : (
                          <LinkIcon className="w-8 h-8 text-gray-300" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <input
                          type="text"
                          value={logoUrl}
                          onChange={(e) => setLogoUrl(e.target.value)}
                          placeholder="Paste logo URL here..."
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button
                        onClick={() => setLogoUrl('')}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors border border-gray-200 dark:border-gray-700"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="flex flex-col items-center justify-start h-full">
           <div className="sticky top-24 w-full">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 flex flex-col items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">QR Code Preview</h3>
              
              <div 
                ref={qrCodeRef}
                className="bg-white p-6 rounded-2xl shadow-inner border-4 border-gray-50 relative group transition-all"
              >
                {!url ? (
                   <div className="w-64 h-64 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-200 rounded-xl">
                      <QrCode className="w-16 h-16 opacity-10 mb-2" />
                      <p className="text-sm font-medium opacity-50">Enter a URL to see QR</p>
                   </div>
                ) : (
                  <>
                    <QRCodeSVG
                      value={url}
                      size={256}
                      level="H"
                      includeMargin={true}
                    />
                    {/* Logo Overlay logic */}
                    {(logoMode === 'file' ? logoPreviewUrl : logoUrl) && (
                       <div
                          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                          style={{
                            width: '60px',
                            height: '60px',
                            backgroundColor: 'white',
                            padding: '4px',
                            borderRadius: '12px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                          }}
                        >
                          <img
                            src={logoMode === 'file' ? logoPreviewUrl : logoUrl}
                            alt="QR Logo"
                            className="w-full h-full object-contain rounded-lg"
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                          />
                        </div>
                    )}
                  </>
                )}
              </div>

              <div className="mt-8 w-full space-y-3">
                <button
                  onClick={handleDownloadQR}
                  disabled={!url}
                  className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-2xl transition-all font-bold shadow-lg hover:shadow-blue-500/20 active:scale-[0.98]"
                >
                  <Download className="w-5 h-5" />
                  Download PNG
                </button>
                <p className="text-center text-[11px] text-gray-500 font-medium">
                  High quality 512x512 resolution
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
