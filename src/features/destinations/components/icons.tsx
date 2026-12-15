import type { SVGProps } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  Home,
  Pencil,
  Plane,
  Plus,
  RefreshCw,
  RotateCw,
  Search,
  Share,
  ShoppingBag,
  SquarePen,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const iconProps = ({ size = 20, strokeWidth = 1.8, ...props }: IconProps) => ({
  size,
  strokeWidth,
  'aria-hidden': true as const,
  ...props,
});

export const SearchIcon = (p: IconProps) => <Search {...iconProps(p)} />;
export const ChevronRightIcon = (p: IconProps) => <ChevronRight {...iconProps(p)} />;
export const ChevronLeftIcon = (p: IconProps) => <ChevronLeft {...iconProps(p)} />;
export const ArrowLeftIcon = (p: IconProps) => <ArrowLeft {...iconProps(p)} />;
export const ArrowRightIcon = (p: IconProps) => <ArrowRight {...iconProps(p)} />;
export const PlusIcon = (p: IconProps) => <Plus {...iconProps(p)} />;
export const CloseIcon = (p: IconProps) => <X {...iconProps(p)} />;
export const PencilIcon = (p: IconProps) => <Pencil {...iconProps(p)} />;
export const EditSquareIcon = (p: IconProps) => <SquarePen {...iconProps(p)} />;
export const EyeIcon = (p: IconProps) => <Eye {...iconProps(p)} />;
export const TrashIcon = (p: IconProps) => <Trash2 {...iconProps(p)} />;
export const CopyIcon = (p: IconProps) => <Copy {...iconProps(p)} />;
export const CheckIcon = (p: IconProps) => <Check {...iconProps(p)} />;
export const RefreshIcon = (p: IconProps) => <RotateCw {...iconProps(p)} />;
export const ShareIcon = (p: IconProps) => <Share {...iconProps(p)} />;
/** Circular refresh/transfer glyph for "Move" and money-movement rows. */
export const MoveMoneyIcon = (p: IconProps) => <RefreshCw {...iconProps(p)} />;

/** Category glyphs for the wallet cards, picked by slug/name keywords. */
export const PlaneIcon = (p: IconProps) => <Plane {...iconProps(p)} />;
export const PulseIcon = (p: IconProps) => <Activity {...iconProps(p)} />;
export const PocketIcon = (p: IconProps) => <ShoppingBag {...iconProps(p)} />;
export const HomeIcon = (p: IconProps) => <Home {...iconProps(p)} />;
export const BookIcon = (p: IconProps) => <BookOpen {...iconProps(p)} />;
export const WalletIcon = (p: IconProps) => <Wallet {...iconProps(p)} />;
