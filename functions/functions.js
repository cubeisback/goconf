import { css } from '@emotion/css';

export function formatDate(dateString) {
  if (!dateString) return "";

  const [day, month, year] = dateString.split('.');

  if (!day || !month || !year) return "";

  const date = new Date(year, month - 1, day);

  if (isNaN(date)) return "";

  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date).replace(' г.', '');
}

export function formatPrice(price) {
  const str = String(price).replace(/\D/g, '');
  return str.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function decodeHtmlEntities(str) {
	const parser = new DOMParser();
	const doc = parser.parseFromString(str, 'text/html');
	return doc.documentElement.textContent;
}

export const getApiUrl = (url) => {
  if (url.startsWith("http")) return url;
  return `https://goconf.ru${url}`;
};

export const detectVideoType = (input) => {
  if (!input || input.trim() === '') return null;

  const trimmedInput = input.trim();

  if (trimmedInput.startsWith('<iframe')) {
    return parseIframe(trimmedInput);
  }

  if (trimmedInput.startsWith('http')) {
    return parseUrl(trimmedInput);
  }

  return null;
};

const parseIframe = (iframe) => {

  const srcMatch = iframe.match(/src=["']([^"']+)["']/);
  if (!srcMatch) return null;

  const src = srcMatch[1];
  return parseSource(src);
};

const parseUrl = (url) => {
  return parseSource(url);
};

const parseSource = (src) => {

  if (src.includes('youtube.com') || src.includes('youtu.be')) {
    const videoId = extractYouTubeId(src);
    if (!videoId) return null;

    return {
      type: 'youtube',
      id: videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      originalSrc: src
    };
  }

  if (src.includes('vk.com') || src.includes('vkvideo.ru')) {
    const videoId = extractVKId(src);
    if (!videoId) return null;

    return {
      type: 'vk',
      id: videoId,
      embedUrl: `https://vk.com/video_ext.php?${videoId}`,
      originalSrc: src
    };
  }

  return null;
};

const extractYouTubeId = (url) => {

  const patterns = [
    /(?:youtube\.com\/embed\/)([\w\-_]+)/,
    /(?:youtube\.com\/watch\?v=)([\w\-_]+)/,
    /(?:youtu\.be\/)([\w\-_]+)/,
    /(?:youtube\.com\/.*[?&]v=)([\w\-_]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
};

const extractVKId = (url) => {

  const vkPattern1 = /video-(\d+_\d+)/;
  const match1 = url.match(vkPattern1);
  if (match1) return `oid=-${match1[1].split('_')[0]}&id=${match1[1].split('_')[1]}`;

  const vkPattern2 = /video\/(?:video-)?(\d+_\d+)/;
  const match2 = url.match(vkPattern2);
  if (match2) return `oid=-${match2[1].split('_')[0]}&id=${match2[1].split('_')[1]}`;

  const vkPattern3 = /video_ext\.php\?(.+)/;
  const match3 = url.match(vkPattern3);
  if (match3) return match3[1];

  return null;
};

export const VideoPlayer = ({ videoData }) => {
  if (!videoData) return null;

  const { type, embedUrl } = videoData;

  const commonIframeProps = {
    width: "100%",
    height: "500",
    className: css`
      display: block;
      width: 100%;
      height: 500px;

      @media (max-width: 575px) {
        height: 250px;
      }
    `,
    frameBorder: "0",
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    allowFullScreen: true,
    title: "Video player"
  };

  if (type === 'youtube') {
    return (
      <div className="video-container">
        <iframe
          src={embedUrl}
          {...commonIframeProps}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  if (type === 'vk') {
    return (
      <div className="video-container">
        <iframe
          src={embedUrl}
          {...commonIframeProps}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return null;
};
