// Photos and videos shown on the home page ("Photos & videos", which replaced the
// Technology & innovation rail at the client's request, 24 Dec 2026).
// Files live in public/assets/media and public/assets/showroom. Each video is offered as
// AV1 WebM (smaller) and H.264 MP4 (plays everywhere); neither downloads until Play.

export const VIDEOS = [
  {
    key: 'surat-reel',
    title: 'Riding Surat on a Tunwal',
    caption: 'Our Surat reel — the city, the showroom and the ride.',
    src: '/assets/media/surat-reel.mp4',
    av1: '/assets/media/surat-reel.webm',
    poster: '/assets/media/surat-reel-poster.webp',
    orientation: 'portrait'
  },
  {
    key: 'roma-s-film',
    title: 'Tunwal Roma S',
    caption: 'Tunwal E-Motors film of the Roma S.',
    src: '/assets/media/tunwal-roma-s-film.mp4',
    av1: '/assets/media/tunwal-roma-s-film.webm',
    poster: '/assets/media/tunwal-roma-s-film-poster.webp',
    orientation: 'landscape'
  }
];

export const PHOTOS = [
  { url: '/assets/showroom/showroom-floor.webp', title: 'The showroom floor', caption: 'The Tunwal range on display', alt: 'Tunwal electric scooters on the showroom floor' },
  { url: '/assets/showroom/showroom-lineup.webp', title: 'Line-up', caption: 'Compare models side by side', alt: 'A line-up of Tunwal electric scooters in the showroom' },
  { url: '/assets/media/surat-reel-showroom.webp', title: 'Riding out', caption: 'From our showroom into Surat', alt: 'Rider leaving the showroom on a Tunwal scooter' },
  { url: '/assets/showroom/showroom-lineup-wide.webp', title: 'In the showroom', caption: 'See the range in person', alt: 'Tunwal electric scooters in the showroom' },
  { url: '/assets/media/surat-reel-rider.webp', title: 'On the road', caption: 'Helmet on, ride electric', alt: 'Rider wearing a helmet on a Tunwal scooter' },
  { url: '/assets/media/surat-reel-heritage.webp', title: 'Around Surat', caption: 'Shot in the old city', alt: 'Rider in Surat old city' }
];

export const TUNWAL_INSTAGRAM = 'https://www.instagram.com/tunwal_emotors/';
