import {
  Coffee,
  MessageCircleMore,
  MessagesSquare,
  Search,
  Send,
  UserRoundCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Icon names used in src/content/site.ts. */
export const icons = {
  search: Search,
  send: Send,
  coffee: Coffee,
  messages: MessagesSquare,
  userCheck: UserRoundCheck,
  users: Users,
  chat: MessageCircleMore,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  const Component = icons[name];
  return <Component aria-hidden className={className} strokeWidth={1.75} />;
}
