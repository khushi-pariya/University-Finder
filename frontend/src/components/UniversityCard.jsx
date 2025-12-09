import { useRef, useState } from 'react';
import { toJpeg } from 'html-to-image';

export default function UniversityCard({ university }) {
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toJpeg(cardRef.current, { quality: 0.95, pixelRatio: 2 });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${university.name.replace(/\s+/g, '_')}.jpeg`;
      link.click();
    } catch (err) {
      console.error('Failed to download card', err);
      alert('Unable to download this card. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const primaryUrl = university.web_pages?.[0];

  return (
    <article className="card" ref={cardRef}>
      <div className="card-header">
        <div className="badge">{university.alpha_two_code || university.country?.slice(0, 2)}</div>
        <button type="button" className="ghost" onClick={handleDownload} disabled={downloading}>
          {downloading ? 'Saving…' : 'Download JPEG'}
        </button>
      </div>
      <h3 className="card-title">{university.name}</h3>
      <p className="card-meta">
        {university.country}
        {university.state_province ? ` • ${university.state_province}` : ''}
      </p>
      {primaryUrl ? (
        <a className="card-link" href={primaryUrl} target="_blank" rel="noreferrer">
          {primaryUrl}
        </a>
      ) : (
        <span className="card-link muted">No website listed</span>
      )}
    </article>
  );
}

