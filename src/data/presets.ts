import {
  ChatThemeId,
  ChatWallpaperId,
  SongTrack,
  StickerPreset,
} from '../types/lunora';

export const ASSETS = {
  avatarLayla: '/src/assets/images/avatar_layla_1795788620589.jpg',
  avatarNoura: '/src/assets/images/avatar_noura_1795788620499.jpg',
  fashionSilk: '/src/assets/images/post_fashion_silk_1795788621746.jpg',
  decorVanity: '/src/assets/images/post_decor_vanity_1795788621943.jpg',
  skincareRitual: '/src/assets/images/post_skincare_ritual_1795788622431.jpg',
  artTea: '/src/assets/images/post_art_tea_1795788622903.jpg',
  artMoonlight: '/src/assets/images/post_art_moonlight_1795788623312.jpg',
  fashionAbaya: '/src/assets/images/post_fashion_abaya_1795788624979.jpg',
};

export const STICKER_PRESETS: StickerPreset[] = [
  {id: 'st-moon', emoji: '🌙', label: 'هلال المساء'},
  {id: 'st-sparkles', emoji: '✨', label: 'بريق هادئ'},
  {id: 'st-lavender', emoji: '🪻', label: 'خزامى'},
  {id: 'st-butterfly', emoji: '🦋', label: 'فراشة'},
  {id: 'st-ribbon', emoji: '🩰', label: 'شريط حرير'},
  {id: 'st-pearl', emoji: '🤍', label: 'قلب لؤلؤي'},
  {id: 'st-candle', emoji: '🕯️', label: 'شمعة دافئة'},
  {id: 'st-blossom', emoji: '🌸', label: 'زهرة ناعمة'},
];

export const SONG_TRACKS: SongTrack[] = [
  {
    id: 'song-1',
    title: 'ضوء القمر',
    artist: 'ريم خالد',
    duration: '0:28',
  },
  {
    id: 'song-2',
    title: 'ليالي الخزامى',
    artist: 'نغم ليلي',
    duration: '0:34',
  },
  {
    id: 'song-3',
    title: 'سكون المطر',
    artist: 'عود وبيانو',
    duration: '0:22',
  },
  {
    id: 'song-4',
    title: 'همس الغسق',
    artist: 'لونا آرت',
    duration: '0:30',
  },
];

export interface ChatThemeConfig {
  id: ChatThemeId;
  name: string;
  swatchClass: string;
  sentBubbleClass: string;
  accentTextClass: string;
}

export const CHAT_THEMES: ChatThemeConfig[] = [
  {
    id: 'night-violet',
    name: 'توهج الليل البنفسجي',
    swatchClass: 'from-[#6D4AFF] via-[#8B5CF6] to-[#EC4899]',
    sentBubbleClass:
      'border-[#D4C2FC]/35 bg-gradient-to-tr from-[#6D4AFF]/70 via-[#8B5CF6]/55 to-[#EC4899]/35 shadow-[0_6px_22px_rgba(124,58,237,0.25)]',
    accentTextClass: 'text-[#F5C2E7]',
  },
  {
    id: 'soft-lavender',
    name: 'لافندر ناعم',
    swatchClass: 'from-[#A78BFA] via-[#C4B5FD] to-[#DDD6FE]',
    sentBubbleClass:
      'border-[#E9D5FF]/40 bg-gradient-to-tr from-[#7C3AED]/55 via-[#A78BFA]/55 to-[#C4B5FD]/45 shadow-[0_6px_22px_rgba(167,139,250,0.24)]',
    accentTextClass: 'text-[#DDD6FE]',
  },
  {
    id: 'rose-dusk',
    name: 'غسق وردي',
    swatchClass: 'from-[#BE185D] via-[#EC4899] to-[#F5C2E7]',
    sentBubbleClass:
      'border-[#FBCFE8]/35 bg-gradient-to-tr from-[#9D174D]/70 via-[#DB2777]/55 to-[#F472B6]/40 shadow-[0_6px_22px_rgba(236,72,153,0.24)]',
    accentTextClass: 'text-[#FBCFE8]',
  },
  {
    id: 'midnight-berry',
    name: 'توت منتصف الليل',
    swatchClass: 'from-[#3B0764] via-[#7E22CE] to-[#BE123C]',
    sentBubbleClass:
      'border-[#E879F9]/30 bg-gradient-to-tr from-[#4C1D95]/80 via-[#7E22CE]/65 to-[#BE185D]/45 shadow-[0_6px_22px_rgba(147,51,234,0.25)]',
    accentTextClass: 'text-[#F0ABFC]',
  },
];

export interface ChatWallpaperConfig {
  id: ChatWallpaperId;
  name: string;
  previewClass: string;
  containerClass: string;
}

export const CHAT_WALLPAPERS: ChatWallpaperConfig[] = [
  {
    id: 'default',
    name: 'الافتراضي الهادئ',
    previewClass: 'bg-[#120B22]',
    containerClass: 'bg-transparent',
  },
  {
    id: 'nebula',
    name: 'سديم الليل',
    previewClass:
      'bg-[radial-gradient(circle_at_30%_25%,rgba(167,139,250,0.45),transparent_55%),radial-gradient(circle_at_80%_75%,rgba(244,114,182,0.35),#120B22)]',
    containerClass: 'chat-wallpaper-nebula',
  },
  {
    id: 'stars',
    name: 'نجوم خافتة',
    previewClass: 'chat-wallpaper-stars bg-[#0F091C]',
    containerClass: 'chat-wallpaper-stars',
  },
  {
    id: 'glass-mesh',
    name: 'شبكة زجاجية',
    previewClass: 'chat-wallpaper-mesh bg-[#130C24]',
    containerClass: 'chat-wallpaper-mesh',
  },
  {
    id: 'solid-dark',
    name: 'داكن صامت',
    previewClass: 'bg-[#090512]',
    containerClass: 'bg-[#090512]/80',
  },
];

export const SNAPSHOT_PRESETS = [
  {label: 'حرير المساء', src: ASSETS.fashionSilk},
  {label: 'ركن القمر', src: ASSETS.decorVanity},
  {label: 'ماتشا وفن', src: ASSETS.artTea},
  {label: 'إطلالة الغسق', src: ASSETS.fashionAbaya},
  {label: 'سيروم الخزامى', src: ASSETS.skincareRitual},
];
