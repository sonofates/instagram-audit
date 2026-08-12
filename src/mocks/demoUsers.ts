import type { InstagramUser } from '../types/domain';

const names = [
  ['alina.frames', 'Alina Moreno'],
  ['brassandbone', 'Theo Walsh'],
  ['citrus.archive', 'Mara Kim'],
  ['dawnledger', 'Jon Bell'],
  ['elias.market', 'Elias Noor'],
  ['fieldnotes.studio', 'Nadia Reyes'],
  ['glint.supply', 'Remy Park'],
  ['harbor.sequence', 'Ivy Chen'],
  ['inkline.daily', 'Sofia Grant'],
  ['juniper.signal', 'Cal Reed'],
  ['keystone.labs', 'Mina Torres'],
  ['lowlight.club', 'Owen Voss'],
  ['morrow.paper', 'Ana Silva'],
  ['northstar.type', 'Noah Kim'],
  ['opal.catalog', 'Maya Stone'],
  ['public.record', 'Ari Lane'],
  ['quiet.current', 'Lena Park'],
  ['riverindex', 'Milo Reed'],
  ['signal.garden', 'Iris Wood'],
  ['tender.forms', 'Elio Hart'],
  ['understory.lab', 'Nora Vale'],
  ['violetledger', 'Rae Lin'],
  ['westward.memo', 'Leo Grant'],
  ['yellowframe', 'Mia Moss'],
  ['zenith.office', 'Ada Cole'],
] as const;

export const DEMO_USERS: InstagramUser[] = names.map(([username, fullName], index) => ({
  id: String(index + 1),
  username,
  fullName,
  profilePictureUrl: `demo-avatar:${index}`,
  isPrivate: index % 4 === 1,
  isVerified: index % 9 === 0,
  relationship: index % 7 === 2 ? 'unknown' : index % 3 === 2 ? 'follows_you' : 'not_following_you',
}));
