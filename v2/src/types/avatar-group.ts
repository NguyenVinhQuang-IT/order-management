export type AvatarItem = {
  src: string;
  alt?: string;
  label?: string;
};

export type AvatarGroupProps = {
  avatars: AvatarItem[];
  maxVisible?: number;
  size?: number;
  overlap?: number;
};
